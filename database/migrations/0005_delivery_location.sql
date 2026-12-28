-- Store the optional delivery location selected on the map.
ALTER TABLE restaurant_profiles
ADD COLUMN IF NOT EXISTS delivery_latitude DOUBLE PRECISION,
ADD COLUMN IF NOT EXISTS delivery_longitude DOUBLE PRECISION;