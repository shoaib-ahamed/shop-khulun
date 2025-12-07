-- 008_add_images_column.sql
-- Migration to add proper images JSONB column to products and remove legacy image_url

-- 1. Add images JSONB column (default empty array)
ALTER TABLE products ADD COLUMN IF NOT EXISTS images JSONB NOT NULL DEFAULT '[]'::jsonb;

-- 2. Migrate existing image_url data into images array (if any rows have image_url)
UPDATE products SET images = jsonb_build_array(image_url) WHERE image_url IS NOT NULL AND image_url <> '';

-- 3. Optionally drop the old image_url column (commented out – keep for backward compatibility if needed)
-- ALTER TABLE products DROP COLUMN IF EXISTS image_url;

-- 4. Add index on images (GIN index for JSONB containment queries)
CREATE INDEX IF NOT EXISTS idx_products_images_gin ON products USING GIN (images);

-- End of migration
