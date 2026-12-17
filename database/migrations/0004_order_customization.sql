-- Save each item's choices so order history can show exactly what was ordered.
ALTER TABLE restaurant_order_items
ADD COLUMN IF NOT EXISTS customization jsonb NOT NULL DEFAULT '{}'::jsonb;