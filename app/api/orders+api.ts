import { neon } from "@neondatabase/serverless";
import { menuCatalog } from "../../src/features/menu/catalog";
import { getNeonUserId } from "../../src/lib/server/neonUser";

type CustomizationInput = { 
  side?: unknown;
  drink?: unknown;
  extras?: unknown;
  removedIngredients?: unknown;
}

type CheckedLine = {
  id: string;
  name: string;
  unitPriceCents: number;
  quantity: number;
  customization: {
    side: string | null;
    drink: string | null;
    extras: string[];
    removedIngredients: string[];
  };
};

function getDatabase() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) throw new Error("DATABASE_URL is missing.");
  return neon(databaseUrl);
}

function unauthorized() {
  return Response.json(
    { error: "Please sign in to view or place orders." }, 
    { status: 401 });
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((entry) => typeof entry === "string");
}

export async function GET(request: Request) {
  try {
    const userId = await getNeonUserId(request);
    if (!userId) return unauthorized();

    const sql = getDatabase();
    const orders = await sql`
      SELECT
        o.id,
        o.status,
        o.total::float8 AS total,
        o.created_at AS "createdAt",
        o.delivery_address AS "deliveryAddress",
        o.payment_method AS "paymentMethod",
        COALESCE(
          json_agg(json_build_object(
            'id', oi.menu_item_id,
            'name', oi.menu_item_name,
            'price', oi.unit_price::float8,
            'quantity', oi.quantity
            'customization', oi.customization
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
    const userId = await getNeonUserId(request);
    if (!userId) return unauthorized();

    let body: { items?: unknown; deliveryAddress?: unknown; paymentChoice?: unknown };
    
    try {
      body = await request.json();
    } catch {
      return Response.json({ error: "The order details were not valid." }, { status: 400 });
    }
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return Response.json({ error: "The order details were not valid." }, { status: 400 });
    }

    if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > 20) {
      return Response.json({ error: "Your bag must contain between 1 and 20 items." }, { status: 400 });
    }

    const lines: CheckedLine[] = [];

    for (const rawLine of body.items) {
      if ( !rawLine || typeof rawLine !== "object" || Array.isArray(rawLine) ) {
        return Response.json(
          { error: "One of the item quantities is not valid." }, 
          { status: 400 });
      }

      const line = rawLine as {
        id?: unknown;
        quantity?: unknown;
        customization?: unknown;
      };

      if ( typeof line.id !== "string" || !Number.isInteger(line.quantity) || (line.quantity as number) < 1 || (line.quantity as number) > 50 ) {
        return Response.json(
          { error: "One of the item quantites is not valid."},
          { status: 400 },
        )
      }

      const menuItem = menuCatalog.find((item) => item.id === line.id);
      if (!menuItem) {
        return Response.json(
          { error: "One of the menu items is no longer available."},
          { status: 400 },
        );
      }

      let requested: CustomizationInput = {};
      if (line.customization !== undefined && line.customization !== null) {
        if ( typeof line.customization !== "object" || Array.isArray(line.customization)) {
          return Response.json(
            { error: "The item choices were not valid."},
            { status: 400 }
          );
        }
        requested = line.customization as CustomizationInput;
      }

      const side = requested.side === undefined ? null : requested.side;
      const drink = requested.drink === undefined ? null : requested.drink;
      const extras = requested.extras === undefined ? [] : requested.extras;
      const removedIngredients = requested.removedIngredients === undefined ? [] : requested.removedIngredients;

      if ( side !== null && ( typeof side !== "string" || !menuItem.sideChoices.includes(side))
        ) {
            return Response.json(
              { error: "That side is not available for this item."},
              { status: 400 },
            );
      }

      if ( drink !== null && (typeof drink !== "string" || !menuItem.drinkChoices.some((choice) => choice.name == drink))
      ) {
         return Response.json(
          { error: "That drink is not available for this item."},
          { status: 400 },
         )
        }
     
     if (!isStringArray(extras) || new Set(extras).size !== extras.length || extras.some((extra) => !menuItem.extras.some((available) => available.name == extra),)) {
          return Response.json(
            { error: "One of the ingredients is not valid for this item."},
            { status: 400},
          )
     }

     if (!isStringArray(removedIngredients) || new Set(removedIngredients).size !== removedIngredients.length || removedIngredients.some(
        (ingredient) => !menuItem.ingredients.includes(ingredient),
     )) {
       return Response.json(
        { error: "One of the ingredients is not valid for this item."},
        { status: 400},
       )
     }

      const drinkPrice = menuItem.drinkChoices.find((choice) => choice.name === drink)?.price ?? 0;
      const extrasPrice = extras.reduce((sum, extraName) => {
        const extra = menuItem.extras.find((choice) => choice.name === extraName);
        return sum + (extra?.price ?? 0);
      }, 0);
     
      // Calculate from the trusted catalogue instead of accepting the app's price.
      const unitPriceCents = Math.round(menuItem.price * 100) + Math.round(drinkPrice * 100) + Math.round(extrasPrice * 100);
       
        lines.push({
        id: menuItem.id,
        name: menuItem.name,
        unitPriceCents,
        quantity: line.quantity as number,
        customization: {
          side,
          drink,
          extras,
          removedIngredients,
        },
      });
    }
    const totalCents = lines.reduce((sum, line) => sum + line.unitPriceCents * line.quantity, 0);
    const deliveryAddress = typeof body.deliveryAddress === "string" ? body.deliveryAddress.trim() : "";
    const paymentChoice = body.paymentChoice;
     
     if (deliveryAddress.length < 8 || deliveryAddress.length > 300) {
       return Response.json(
         { error: "Enter a complete delivery address." }, 
         { status: 400 });
    }

    if (paymentChoice !== "demo-card" && paymentChoice !== "cash") {
      return Response.json(
        { error: "Choose a payment method." }, 
        { status: 400 },
      );
    }

    const sql = getDatabase();
    let paymentMethod = "Cash at collection";

    if (paymentChoice === "demo-card") {
      const profiles = await sql`
        SELECT demo_card_brand AS brand, demo_card_last4 AS last4
        FROM restaurant_profiles
        WHERE user_id = ${userId}
        LIMIT 1
      `;

      if (!profiles[0]) {
        return Response.json(
          { error: "Save your demo card in your profile before using it." }, 
          { status: 400 });
      }

      paymentMethod = `Demo ${profiles[0].brand} ending ${profiles[0].last4}`;
    }
    const created = await sql`
      WITH new_order AS (
        INSERT INTO restaurant_orders (user_id, status, total, delivery_address, payment_method)
        VALUES (${userId}, 'placed', ${totalCents / 100}, ${deliveryAddress}, ${paymentMethod})
        RETURNING id, status, total::float8 AS total, created_at AS "createdAt",
          delivery_address AS "deliveryAddress", payment_method AS "paymentMethod"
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
    if (!order) {
       return Response.json(
        { error: "The order could not be saved." }, 
        { status: 500 }, 
      );
    }
    return Response.json({ order }, { status: 201 });
  } catch {
    return Response.json(
      { error: "Could not place your order. Please try again." }, 
      { status: 500 }
    );
  }
}
