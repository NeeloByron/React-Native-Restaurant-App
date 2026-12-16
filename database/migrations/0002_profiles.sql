CREATE TABLE IF NOT EXISTS restaurant_profiles (
  user_id text PRIMARY KEY,
  first_name text NOT NULL,
  surname text NOT NULL,
  phone text NOT NULL,
  delivery_address text NOT NULL,
  demo_card_brand text NOT NULL CHECK (demo_card_brand IN ('Visa', 'Mastercard')),
  demo_card_last4 char(4) NOT NULL CHECK (demo_card_last4 ~ '^[0-9]{4}$'),
  demo_card_expiry_month smallint NOT NULL CHECK (demo_card_expiry_month BETWEEN 1 AND 12),
  demo_card_expiry_year smallint NOT NULL CHECK (demo_card_expiry_year BETWEEN 2020 AND 2100),
  updated_at timestamptz NOT NULL DEFAULT now()
);
