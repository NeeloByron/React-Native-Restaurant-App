CREATE TABLE IF NOT EXISTS restaurant_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text NOT NULL,
  status text NOT NULL DEFAULT 'placed' CHECK (status IN ('placed', 'preparing', 'ready', 'completed', 'cancelled')),
  total numeric(10, 2) NOT NULL CHECK (total >= 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS restaurant_orders_user_created_idx
  ON restaurant_orders (user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS restaurant_order_items (
  id bigserial PRIMARY KEY,
  order_id uuid NOT NULL REFERENCES restaurant_orders(id) ON DELETE CASCADE,
  menu_item_id text NOT NULL,
  menu_item_name text NOT NULL,
  unit_price numeric(10, 2) NOT NULL CHECK (unit_price >= 0),
  quantity integer NOT NULL CHECK (quantity BETWEEN 1 AND 50)
);

CREATE INDEX IF NOT EXISTS restaurant_order_items_order_idx
  ON restaurant_order_items (order_id);
