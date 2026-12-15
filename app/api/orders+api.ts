import { neon } from "@neondatabase/serverless";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { menuCatalog } from "../../src/features/menu/catalog";

type OrderLine = { id: string; quantity: number };

function getServerConfig() {
  const databaseUrl = process.env.DATABASE_URL;
  const authBaseUrl = process.env.NEON_AUTH_BASE_URL;
  const jwksUrl = process.env.NEON_AUTH_JWKS_URL;
  if (!databaseUrl || !authBaseUrl || !jwksUrl) {
    throw new Error("Server configuration is incomplete.");
  }
  return { databaseUrl, authBaseUrl, jwksUrl };
}

let jwks: ReturnType<typeof createRemoteJWKSet> | undefined;

async function requireUser(request: Request) {
  const authorization = request.headers.get("authorization");
  const token = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) return null;

  const { authBaseUrl, jwksUrl } = getServerConfig();
  jwks ??= createRemoteJWKSet(new URL(jwksUrl));
  const issuer = new URL(authBaseUrl).origin;
  try {
    const { payload } = await jwtVerify(token, jwks, {
      algorithms: ["EdDSA"],
      issuer,
      audience: issuer,
    });
    return typeof payload.sub === "string" ? payload.sub : null;
  } catch {
    return null;
  }
}

function unauthorized() {
  return Response.json({ error: "Please sign in to view or place orders." }, { status: 401 });
}

export async function GET(request: Request) {
  try {
    const userId = await requireUser(request);
    if (!userId) return unauthorized();
    const { databaseUrl } = getServerConfig();
    const sql = neon(databaseUrl);
    const orders = await sql`
      SELECT
        o.id,
        o.status,
        o.total::float8 AS total,
        o.created_at AS "createdAt",
        COALESCE(
          json_agg(json_build_object(
            'id', oi.menu_item_id,
            'name', oi.menu_item_name,
            'price', oi.unit_price::float8,
            'quantity', oi.quantity
          )) FILTER (WHERE oi.id IS NOT NULL),
          '[]'::json
        ) AS items
      FROM restaurant_orders o
      LEFT JOIN restaurant_order_items oi ON oi.order_id = o.id
      WHERE o.user_id = ${userId}
      GROUP BY o.id
      ORDER BY o.created_at DESC
      LIMIT 50
    `;
    return Response.json({ orders });
  } catch {
    return Response.json({ error: "Could not load your orders." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const userId = await requireUser(request);
    if (!userId) return unauthorized();

    let body: { items?: unknown };
    try {
      body = await request.json();
    } catch {
      return Response.json({ error: "The order details were not valid." }, { status: 400 });
    }

    if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > 20) {
      return Response.json({ error: "Your bag must contain between 1 and 20 items." }, { status: 400 });
    }

    const lines: { id: string; name: string; unitPriceCents: number; quantity: number }[] = [];
    for (const value of body.items as OrderLine[]) {
      if (
        !value ||
        typeof value.id !== "string" ||
        !Number.isInteger(value.quantity) ||
        value.quantity < 1 ||
        value.quantity > 50
      ) {
        return Response.json({ error: "One of the item quantities is not valid." }, { status: 400 });
      }
      const menuItem = menuCatalog.find((item) => item.id === value.id);
      if (!menuItem) return Response.json({ error: "One of the menu items is no longer available." }, { status: 400 });
      lines.push({
        id: menuItem.id,
        name: menuItem.name,
        unitPriceCents: Math.round(menuItem.price * 100),
        quantity: value.quantity,
      });
    }

    const totalCents = lines.reduce((total, line) => total + line.unitPriceCents * line.quantity, 0);
    const { databaseUrl } = getServerConfig();
    const sql = neon(databaseUrl);
    const created = await sql`
      WITH new_order AS (
        INSERT INTO restaurant_orders (user_id, status, total)
        VALUES (${userId}, 'placed', ${totalCents / 100})
        RETURNING id, status, total::float8 AS total, created_at AS "createdAt"
      ), requested_items AS (
        SELECT * FROM jsonb_to_recordset(${JSON.stringify(lines)}::jsonb)
          AS x(id text, name text, "unitPriceCents" integer, quantity integer)
      ), inserted_items AS (
        INSERT INTO restaurant_order_items
          (order_id, menu_item_id, menu_item_name, unit_price, quantity)
        SELECT new_order.id, requested_items.id, requested_items.name,
          requested_items."unitPriceCents"::numeric / 100, requested_items.quantity
        FROM new_order CROSS JOIN requested_items
        RETURNING order_id
      )
      SELECT new_order.id, new_order.status, new_order.total, new_order."createdAt"
      FROM new_order
      WHERE (SELECT count(*) FROM inserted_items) = ${lines.length}
    `;

    const order = created[0];
    if (!order) return Response.json({ error: "The order could not be saved." }, { status: 500 });
    return Response.json({ order }, { status: 201 });
  } catch {
    return Response.json({ error: "Could not place your order. Please try again." }, { status: 500 });
  }
}
