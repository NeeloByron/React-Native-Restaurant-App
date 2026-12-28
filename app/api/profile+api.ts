import { neon } from "@neondatabase/serverless";
import { getNeonUserId } from "../../src/lib/server/neonUser";

type ProfileInput = {
  firstName?: unknown;
  surname?: unknown;
  phone?: unknown;
  deliveryAddress?: unknown;
  deliveryLocation?: unknown;
  demoCardBrand?: unknown;
  demoCardLast4?: unknown;
  demoCardExpiryMonth?: unknown;
  demoCardExpiryYear?: unknown;
};

function responseForMissingAuth() {
  return Response.json({ error: "Please sign in to view or update your profile." }, { status: 401 });
}

function getDatabase() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) throw new Error("DATABASE_URL is missing.");
  return neon(databaseUrl);
}

export async function GET(request: Request) {
  try {
    const userId = await getNeonUserId(request);
    if (!userId) return responseForMissingAuth();

    const sql = getDatabase();
    const rows = await sql`
      SELECT
        first_name AS "firstName",
        surname,
        phone,
        delivery_address AS "deliveryAddress",
        CASE
          WHEN delivery_latitude IS NOT NULL
            AND delivery_longitude IS NOT NULL
        THEN jsonb_build_object(
            'latitude', delivery_latitude,
            'longitude', delivery_longitude
          )
         ELSE NULL
        END AS "deliveryLocation",
        demo_card_brand AS "demoCardBrand",
        demo_card_last4 AS "demoCardLast4",
        demo_card_expiry_month AS "demoCardExpiryMonth",
        demo_card_expiry_year AS "demoCardExpiryYear"
      FROM restaurant_profiles
      WHERE user_id = ${userId}
      LIMIT 1
    `;
    return Response.json({ profile: rows[0] ?? null });
  } catch {
    return Response.json({ error: "Could not load your profile." }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const userId = await getNeonUserId(request);
    if (!userId) return responseForMissingAuth();

    let body: ProfileInput;
    try {
      body = await request.json();
    } catch {
      return Response.json({ error: "The profile details were not valid." }, { status: 400 });
    }
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return Response.json({ error: "The profile details were not valid." }, { status: 400 });
    }

    const firstName = typeof body.firstName === "string" ? body.firstName.trim() : "";
    const surname = typeof body.surname === "string" ? body.surname.trim() : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";
    const deliveryAddress = typeof body.deliveryAddress === "string" ? body.deliveryAddress.trim() : "";
    
    const location = body.deliveryLocation; // Read the optional location selected on the map.

    let latitude: number | null = null;
    let longitude: number | null = null;

    if (location != null) {
     if (
       typeof location !== "object" ||
       !("latitude" in location) ||
       !("longitude" in location) ||
       typeof location.latitude !== "number" ||
       typeof location.longitude !== "number" ||
       !Number.isFinite(location.latitude) ||
       !Number.isFinite(location.longitude) ||
        Math.abs(location.latitude) > 90 ||
        Math.abs(location.longitude) > 180
    ) {
       return Response.json(
           { error: "Select a valid delivery location." },
           { status: 400 },
        );
      }

    latitude = location.latitude;
    longitude = location.longitude;
   }
    const cardBrand = body.demoCardBrand;
    const cardLast4 = typeof body.demoCardLast4 === "string" ? body.demoCardLast4.trim() : "";
    const month = Number(body.demoCardExpiryMonth);
    const year = Number(body.demoCardExpiryYear);
    const now = new Date();
    const expiryIsPast = year < now.getFullYear() || (year === now.getFullYear() && month < now.getMonth() + 1);

    if (firstName.length < 1 || surname.length < 1 || deliveryAddress.length < 8) {
      return Response.json({ error: "Enter your first name, surname, and a full delivery address." }, { status: 400 });
    }
    if (!/^\+?[0-9\s()-]{7,20}$/.test(phone)) {
      return Response.json({ error: "Enter a valid contact number." }, { status: 400 });
    }
    if (cardBrand !== "Visa" && cardBrand !== "Mastercard") {
      return Response.json({ error: "Choose Visa or Mastercard for the demo card." }, { status: 400 });
    }
    if (!/^\d{4}$/.test(cardLast4) || !Number.isInteger(month) || month < 1 || month > 12 || !Number.isInteger(year) || year < now.getFullYear() || year > 2100 || expiryIsPast) {
      return Response.json({ error: "Enter the demo card's last four digits and a valid expiry." }, { status: 400 });
    }

    const sql = getDatabase();
    const rows = await sql`
      INSERT INTO restaurant_profiles (
        user_id, first_name, surname, phone, delivery_address, 
        delivery_latitude, delivery_longitude,
        demo_card_brand, demo_card_last4, 
        demo_card_expiry_month, demo_card_expiry_year
      ) VALUES (
        ${userId}, ${firstName}, ${surname}, ${phone}, ${deliveryAddress},
        ${latitude}, ${longitude},
        ${cardBrand}, ${cardLast4}, ${month}, ${year} 
      )
      ON CONFLICT (user_id) DO UPDATE SET
        first_name = EXCLUDED.first_name,
        surname = EXCLUDED.surname,
        phone = EXCLUDED.phone,
        delivery_address = EXCLUDED.delivery_address,
        delivery_latitude = EXCLUDED.delivery_latitude,
        delivery_longitude = EXCLUDED.delivery_longitude,
        demo_card_brand = EXCLUDED.demo_card_brand,
        demo_card_last4 = EXCLUDED.demo_card_last4,
        demo_card_expiry_month = EXCLUDED.demo_card_expiry_month,
        demo_card_expiry_year = EXCLUDED.demo_card_expiry_year,
        updated_at = now()
        RETURNING
             first_name AS "firstName", surname, phone,
             delivery_address AS "deliveryAddress",
            CASE
        WHEN delivery_latitude IS NOT NULL
         AND delivery_longitude IS NOT NULL
        THEN jsonb_build_object(
            'latitude', delivery_latitude,
            'longitude', delivery_longitude
         )
        ELSE NULL
        END AS "deliveryLocation",
        demo_card_brand AS "demoCardBrand",
        demo_card_last4 AS "demoCardLast4",
        demo_card_expiry_month AS "demoCardExpiryMonth",
        demo_card_expiry_year AS "demoCardExpiryYear"
    `;
    return Response.json({ profile: rows[0] }, { status: 200 });
  } catch {
    return Response.json({ error: "Could not save your profile. Please try again." }, { status: 500 });
  }
}
