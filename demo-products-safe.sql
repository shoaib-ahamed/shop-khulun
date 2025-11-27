-- =====================================================
-- DEMO DATA - SHOP KHULEN (SAFE VERSION)
-- =====================================================
-- This SQL file contains demo products for testing
-- Run this after setting up your database schema
-- Uses INSERT ... ON CONFLICT to handle duplicates safely

-- IMPORTANT: Before running this file:
-- 1. First run the "CREATE DEMO TENANT" SQL below (uncomment and run it)
-- 2. Copy the returned tenant ID
-- 3. Replace ALL occurrences of 'bc80d145-6418-4503-8630-70b3c9a6a1db' with your actual tenant ID
--    You can use find-and-replace in your editor

-- =====================================================
-- CREATE DEMO TENANT (RUN THIS FIRST!)
-- =====================================================
-- Uncomment and run this to create a demo tenant
/*
INSERT INTO tenants (
  id,
  name_en,
  name_bn,
  subdomain,
  phone,
  email,
  timezone,
  currency,
  plan,
  max_products,
  max_orders_per_month,
  pos_enabled,
  online_store_enabled,
  created_at,
  updated_at
)
VALUES (
  gen_random_uuid(),
  'Demo Shop',
  'ডেমো দোকান',
  'demo',
  '+8801234567890',
  'demo@shopkhulen.com',
  'Asia/Dhaka',
  'BDT',
  'free',
  1000,
  500,
  true,
  true,
  NOW(),
  NOW()
)
RETURNING id, name_en, subdomain;
*/

-- Then replace all 'bc80d145-6418-4503-8630-70b3c9a6a1db' below with the actual ID from the query above
-- Using find-and-replace: replace 'bc80d145-6418-4503-8630-70b3c9a6a1db' with your UUID

-- =====================================================
-- CATEGORIES (with conflict handling)
-- =====================================================

INSERT INTO categories (id, tenant_id, parent_id, name_en, name_bn, icon, color, display_order, is_active, created_at)
VALUES
  -- Groceries
  ('11111111-1111-1111-1111-111111111111', 'bc80d145-6418-4503-8630-70b3c9a6a1db', NULL, 'Groceries', 'মুদান', '🛒', '#22C55E', 1, true, NOW()),
  ('11111111-1111-1111-1111-111111111112', 'bc80d145-6418-4503-8630-70b3c9a6a1db', '11111111-1111-1111-1111-111111111111', 'Fresh Produce', 'তাজা পণ্য', '🥦', '#16A34A', 1, true, NOW()),
  ('11111111-1111-1111-1111-111111111113', 'bc80d145-6418-4503-8630-70b3c9a6a1db', '11111111-1111-1111-1111-111111111111', 'Dairy & Eggs', 'দুগ্ধ ও ডিম', '🥛', '#F59E0B', 2, true, NOW()),
  ('11111111-1111-1111-1111-111111111114', 'bc80d145-6418-4503-8630-70b3c9a6a1db', '11111111-1111-1111-1111-111111111111', 'Pantry Staples', 'রান্নার উপকরণ', '🌾', '#EAB308', 3, true, NOW()),

  -- Electronics
  ('22222222-2222-2222-2222-222222222221', 'bc80d145-6418-4503-8630-70b3c9a6a1db', NULL, 'Electronics', 'ইলেকট্রনিক্স', '📱', '#3B82F6', 2, true, NOW()),
  ('22222222-2222-2222-2222-222222222222', 'bc80d145-6418-4503-8630-70b3c9a6a1db', '22222222-2222-2222-2222-222222222221', 'Mobile & Accessories', 'মোবাইল ও সামগ্রী', '📱', '#2563EB', 1, true, NOW()),
  ('22222222-2222-2222-2222-222222222223', 'bc80d145-6418-4503-8630-70b3c9a6a1db', '22222222-2222-2222-2222-222222222221', 'Audio & Video', 'অডিও ও ভিডিও', '🎧', '#1D4ED8', 2, true, NOW()),

  -- Fashion
  ('33333333-3333-3333-3333-333333333331', 'bc80d145-6418-4503-8630-70b3c9a6a1db', NULL, 'Fashion', 'ফ্যাশন', '👕', '#EC4899', 3, true, NOW()),
  ('33333333-3333-3333-3333-333333333332', 'bc80d145-6418-4503-8630-70b3c9a6a1db', '33333333-3333-3333-3333-333333333331', 'Men''s Clothing', 'পুরুষদের পোশাক', '👔', '#DB2777', 1, true, NOW()),
  ('33333333-3333-3333-3333-333333333333', 'bc80d145-6418-4503-8630-70b3c9a6a1db', '33333333-3333-3333-3333-333333333331', 'Women''s Clothing', 'মহিলাদের পোশাক', '👗', '#BE185D', 2, true, NOW()),

  -- Home & Living
  ('44444444-4444-4444-4444-444444444441', 'bc80d145-6418-4503-8630-70b3c9a6a1db', NULL, 'Home & Living', 'বাড়ি ও বাসন', '🏠', '#8B5CF6', 4, true, NOW()),
  ('44444444-4444-4444-4444-444444444442', 'bc80d145-6418-4503-8630-70b3c9a6a1db', '44444444-4444-4444-4444-444444444441', 'Kitchen', 'রান্নাঘর', '🍳', '#7C3AED', 1, true, NOW()),
  ('44444444-4444-4444-4444-444444444443', 'bc80d145-6418-4503-8630-70b3c9a6a1db', '44444444-4444-4444-4444-444444444441', 'Bathroom', 'বাথরুম', '🧼', '#6D28D9', 2, true, NOW()),

  -- Health & Beauty
  ('55555555-5555-5555-5555-555555555551', 'bc80d145-6418-4503-8630-70b3c9a6a1db', NULL, 'Health & Beauty', 'স্বাস্থ্য ও সৌন্দর্য', '💄', '#10B981', 5, true, NOW()),
  ('55555555-5555-5555-5555-555555555552', 'bc80d145-6418-4503-8630-70b3c9a6a1db', '55555555-5555-5555-5555-555555555551', 'Skincare', 'ত্বকের যত্ন', '✨', '#059669', 1, true, NOW()),
  ('55555555-5555-5555-5555-555555555553', 'bc80d145-6418-4503-8630-70b3c9a6a1db', '55555555-5555-5555-5555-555555555551', 'Hair Care', 'চুলের যত্ন', '💇', '#047857', 2, true, NOW()),

  -- Beverages
  ('66666666-6666-6666-6666-666666666661', 'bc80d145-6418-4503-8630-70b3c9a6a1db', NULL, 'Beverages', 'পানীয়', '🥤', '#06B6D4', 6, true, NOW()),
  ('66666666-6666-6666-6666-666666666662', 'bc80d145-6418-4503-8630-70b3c9a6a1db', '66666666-6666-6666-6666-666666666661', 'Soft Drinks', 'শীতল পানীয়', '🥤', '#0891B2', 1, true, NOW()),
  ('66666666-6666-6666-6666-666666666663', 'bc80d145-6418-4503-8630-70b3c9a6a1db', '66666666-6666-6666-6666-666666666661', 'Tea & Coffee', 'চা ও কফি', '☕', '#0E7490', 2, true, NOW())
ON CONFLICT (id) DO NOTHING;

-- =====================================================
-- PRODUCTS (with conflict handling)
-- =====================================================

-- GROCERIES - Fresh Produce
INSERT INTO products (id, tenant_id, category_id, sku, name_en, name_bn, description_en, description_bn, cost, price, compare_at_price, track_inventory, stock_quantity, low_stock_threshold, is_active, is_featured, display_order, view_count, purchase_count, created_at, updated_at)
VALUES
  (gen_random_uuid(), 'bc80d145-6418-4503-8630-70b3c9a6a1db', '11111111-1111-1111-1111-111111111112', 'BAN001', 'Fresh Bananas', 'তাজা কলা', 'Organic bananas, locally sourced', 'জৈব কলা, স্থানীয় উৎস', 2.50, 4.99, 6.99, true, 100, 20, true, true, 1, 245, 32, NOW(), NOW()),
  (gen_random_uuid(), 'bc80d145-6418-4503-8630-70b3c9a6a1db', '11111111-1111-1111-1111-111111111112', 'APL001', 'Red Apples (1kg)', 'লাল আপেল (১ কেজি)', 'Fresh red apples from local farms', 'স্থানীয় খামার থেকে তাজা লাল আপেল', 3.00, 5.99, 7.99, true, 85, 15, true, false, 2, 189, 28, NOW(), NOW()),
  (gen_random_uuid(), 'bc80d145-6418-4503-8630-70b3c9a6a1db', '11111111-1111-1111-1111-111111111112', 'ONG001', 'Fresh Onions (1kg)', 'তাজা পেঁয়াজ (১ কেজি)', 'Premium quality onions', 'প্রিমিয়াম মানের পেঁয়াজ', 1.20, 2.49, 3.49, true, 150, 25, true, false, 3, 156, 45, NOW(), NOW()),
  (gen_random_uuid(), 'bc80d145-6418-4503-8630-70b3c9a6a1db', '11111111-1111-1111-1111-111111111112', 'TOM001', 'Fresh Tomatoes (1kg)', 'তাজা টমেটো (১ কেজি)', 'Juicy and ripe tomatoes', 'রসালো ও পাকা টমেটো', 1.50, 2.99, 4.49, true, 120, 20, true, false, 4, 134, 38, NOW(), NOW()),
  (gen_random_uuid(), 'bc80d145-6418-4503-8630-70b3c9a6a1db', '11111111-1111-1111-1111-111111111112', 'POT001', 'Potatoes (1kg)', 'আলু (১ কেজি)', 'Farm fresh potatoes', 'খামার থেকে তাজা আলু', 0.80, 1.99, 2.99, true, 200, 30, true, false, 5, 178, 52, NOW(), NOW()),

  -- GROCERIES - Dairy & Eggs
  (gen_random_uuid(), 'bc80d145-6418-4503-8630-70b3c9a6a1db', '11111111-1111-1111-1111-111111111113', 'MLK001', 'Fresh Milk (1L)', 'তাজা দুধ (১ লিটার)', 'Pure and fresh milk', 'বিশুদ্ধ ও তাজা দুধ', 0.70, 1.29, 1.59, true, 80, 10, true, true, 1, 312, 78, NOW(), NOW()),
  (gen_random_uuid(), 'bc80d145-6418-4503-8630-70b3c9a6a1db', '11111111-1111-1111-1111-111111111113', 'EGG001', 'Farm Eggs (12pcs)', 'খামারি ডিম (১২টি)', 'Fresh farm eggs', 'তাজা খামারি ডিম', 2.00, 3.99, 4.99, true, 60, 8, true, false, 2, 267, 65, NOW(), NOW()),
  (gen_random_uuid(), 'bc80d145-6418-4503-8630-70b3c9a6a1db', '11111111-1111-1111-1111-111111111113', 'YOG001', 'Greek Yogurt (500g)', 'গ্রিক দই (৫০০ গ্রাম)', 'Creamy and healthy yogurt', 'ক্রিমি ও স্বাস্থ্যকর দই', 1.80, 3.49, 4.49, true, 45, 10, true, false, 3, 145, 34, NOW(), NOW()),
  (gen_random_uuid(), 'bc80d145-6418-4503-8630-70b3c9a6a1db', '11111111-1111-1111-1111-111111111113', 'CHZ001', 'Cheddar Cheese (200g)', 'চেডার চিজ (২০০ গ্রাম)', 'Aged cheddar cheese', 'পরিণত চেডার চিজ', 3.50, 5.99, 7.49, true, 30, 5, true, false, 4, 123, 28, NOW(), NOW()),

  -- GROCERIES - Pantry Staples
  (gen_random_uuid(), 'bc80d145-6418-4503-8630-70b3c9a6a1db', '11111111-1111-1111-1111-111111111114', 'RIC001', 'Premium Rice (5kg)', 'প্রিমিয়াম চাল (৫ কেজি)', 'High quality basmati rice', 'উচ্চ মানের বাসমতি চাল', 15.00, 24.99, 29.99, true, 40, 5, true, true, 1, 423, 89, NOW(), NOW()),
  (gen_random_uuid(), 'bc80d145-6418-4503-8630-70b3c9a6a1db', '11111111-1111-1111-1111-111111111114', 'OIL001', 'Cooking Oil (1L)', 'রান্নার তেল (১ লিটার)', 'Pure sunflower cooking oil', 'বিশুদ্ধ সূর্যমুখী রান্নার তেল', 2.50, 4.49, 5.49, true, 70, 10, true, false, 2, 356, 72, NOW(), NOW()),
  (gen_random_uuid(), 'bc80d145-6418-4503-8630-70b3c9a6a1db', '11111111-1111-1111-1111-111111111114', 'SUG001', 'Sugar (1kg)', 'চিনি (১ কেজি)', 'Refined white sugar', 'পরিশোধিত সাদা চিনি', 1.00, 1.79, 2.29, true, 90, 15, true, false, 3, 289, 58, NOW(), NOW()),
  (gen_random_uuid(), 'bc80d145-6418-4503-8630-70b3c9a6a1db', '11111111-1111-1111-1111-111111111114', 'SAL001', 'Table Salt (1kg)', 'টেবিল লবণ (১ কেজি)', 'Fine quality iodized salt', 'মিহি মানের আয়োডিন যুক্ত লবণ', 0.50, 0.99, 1.29, true, 120, 20, true, false, 4, 198, 42, NOW(), NOW()),
  (gen_random_uuid(), 'bc80d145-6418-4503-8630-70b3c9a6a1db', '11111111-1111-1111-1111-111111111114', 'FLO001', 'All-Purpose Flour (1kg)', 'সর্বমুঠি ময়দা (১ কেজি)', 'Premium wheat flour', 'প্রিমিয়াম গমের ময়দা', 0.80, 1.49, 1.99, true, 100, 15, true, false, 5, 234, 48, NOW(), NOW()),

  -- ELECTRONICS - Mobile & Accessories
  (gen_random_uuid(), 'bc80d145-6418-4503-8630-70b3c9a6a1db', '22222222-2222-2222-2222-222222222222', 'MOB001', 'Wireless Bluetooth Headphones', 'ওয়্যারলেস ব্লুটুথ হেডফোন', 'Premium noise-canceling headphones', 'প্রিমিয়াম নয়েজ-ক্যান্সেলিং হেডফোন', 45.00, 89.99, 129.99, true, 25, 5, true, true, 1, 567, 123, NOW(), NOW()),
  (gen_random_uuid(), 'bc80d145-6418-4503-8630-70b3c9a6a1db', '22222222-2222-2222-2222-222222222222', 'MOB002', 'Phone Case - Clear', 'ফোন কেজ - স্পষ্ট', 'Transparent protective phone case', 'স্বচ্ছ সুরক্ষামূলক ফোন কেস', 2.00, 4.99, 7.99, true, 150, 30, true, false, 2, 345, 87, NOW(), NOW()),
  (gen_random_uuid(), 'bc80d145-6418-4503-8630-70b3c9a6a1db', '22222222-2222-2222-2222-222222222222', 'MOB003', 'USB-C Charging Cable (2m)', 'ইউএসবি-সি চার্জিং কেবল (২ মি)', 'Fast charging USB-C cable', 'দ্রুত চার্জিং ইউএসবি-সি কেবল', 3.00, 7.99, 9.99, true, 80, 15, true, false, 3, 234, 65, NOW(), NOW()),
  (gen_random_uuid(), 'bc80d145-6418-4503-8630-70b3c9a6a1db', '22222222-2222-2222-2222-222222222222', 'MOB004', 'Power Bank 10000mAh', 'পাওয়ার ব্যাংক ১০০০০mAh', 'Portable high-capacity power bank', 'বহনযোগ্য উচ্চ ক্ষমতার পাওয়ার ব্যাংক', 12.00, 24.99, 29.99, true, 50, 10, true, false, 4, 456, 98, NOW(), NOW()),

  -- ELECTRONICS - Audio & Video
  (gen_random_uuid(), 'bc80d145-6418-4503-8630-70b3c9a6a1db', '22222222-2222-2222-2222-222222222223', 'AUD001', 'Smart Watch', 'স্মার্ট ওয়াচ', 'Fitness tracking smart watch with heart rate monitor', 'হার্ট রেট মনিটর সহ ফিটনেস ট্র্যাকিং স্মার্ট ওয়াচ', 120.00, 199.99, 249.99, true, 20, 5, true, true, 1, 623, 145, NOW(), NOW()),
  (gen_random_uuid(), 'bc80d145-6418-4503-8630-70b3c9a6a1db', '22222222-2222-2222-2222-222222222223', 'AUD002', 'Bluetooth Speaker', 'ব্লুটুথ স্পিকার', 'Portable wireless speaker with deep bass', 'গভীর বাস সহ বহনযোগ্য ওয়্যারলেস স্পিকার', 25.00, 49.99, 59.99, true, 35, 8, true, false, 2, 378, 82, NOW(), NOW()),
  (gen_random_uuid(), 'bc80d145-6418-4503-8630-70b3c9a6a1db', '22222222-2222-2222-2222-222222222223', 'AUD003', 'USB Microphone', 'ইউএসবি মাইক্রোফোন', 'High-quality USB microphone for streaming', 'স্ট্রিমিং এর জন্য উচ্চ মানের ইউএসবি মাইক্রোফোন', 30.00, 59.99, 79.99, true, 28, 5, true, false, 3, 289, 67, NOW(), NOW()),

  -- FASHION - Men's Clothing
  (gen_random_uuid(), 'bc80d145-6418-4503-8630-70b3c9a6a1db', '33333333-3333-3333-3333-333333333332', 'MEN001', 'Cotton T-Shirt', 'কটন টি-শার্ট', 'Comfortable 100% cotton t-shirt', 'আরামদায়ক ১০০% কটন টি-শার্ট', 8.00, 19.99, 24.99, true, 60, 12, true, false, 1, 432, 95, NOW(), NOW()),
  (gen_random_uuid(), 'bc80d145-6418-4503-8630-70b3c9a6a1db', '33333333-3333-3333-3333-333333333332', 'MEN002', 'Casual Jeans', 'ক্যাজুয়াল জিন্স', 'Slim fit denim jeans', 'স্লিম ফিট ডেনিম জিন্স', 15.00, 34.99, 44.99, true, 45, 10, true, false, 2, 356, 78, NOW(), NOW()),
  (gen_random_uuid(), 'bc80d145-6418-4503-8630-70b3c9a6a1db', '33333333-3333-3333-3333-333333333332', 'MEN003', 'Formal Shirt', 'ফরমাল শার্ট', 'Premium cotton formal shirt', 'প্রিমিয়াম কটন ফরমাল শার্ট', 18.00, 29.99, 39.99, true, 40, 8, true, false, 3, 298, 72, NOW(), NOW()),

  -- FASHION - Women's Clothing
  (gen_random_uuid(), 'bc80d145-6418-4503-8630-70b3c9a6a1db', '33333333-3333-3333-3333-333333333333', 'WOM001', 'Summer Dress', 'গ্রীষ্মের পোশাক', 'Light and airy summer dress', 'হালকা ও বাতাস চলাচলে গ্রীষ্মের পোশাক', 12.00, 24.99, 32.99, true, 50, 10, true, true, 1, 489, 112, NOW(), NOW()),
  (gen_random_uuid(), 'bc80d145-6418-4503-8630-70b3c9a6a1db', '33333333-3333-3333-3333-333333333333', 'WOM002', 'Leather Handbag', 'চামড়ার হ্যান্ডব্যাগ', 'Genuine leather handbag', 'অসল চামড়ার হ্যান্ডব্যাগ', 25.00, 54.99, 69.99, true, 30, 5, true, false, 2, 367, 84, NOW(), NOW()),
  (gen_random_uuid(), 'bc80d145-6418-4503-8630-70b3c9a6a1db', '33333333-3333-3333-3333-333333333333', 'WOM003', 'Silk Scarf', 'রেশমি রুমাল', 'Elegant silk scarf', 'মার্জিত রেশমি রুমাল', 10.00, 19.99, 26.99, true, 55, 10, true, false, 3, 245, 58, NOW(), NOW()),

  -- HOME & LIVING - Kitchen
  (gen_random_uuid(), 'bc80d145-6418-4503-8630-70b3c9a6a1db', '44444444-4444-4444-4444-444444444442', 'KIT001', 'Ceramic Dinner Set', 'সিরামিক ডিনার সেট', '16-piece ceramic dinnerware set', '১৬-টুকরো সিরামিক ডিনারওয়্যার সেট', 30.00, 59.99, 79.99, true, 20, 3, true, false, 1, 298, 56, NOW(), NOW()),
  (gen_random_uuid(), 'bc80d145-6418-4503-8630-70b3c9a6a1db', '44444444-4444-4444-4444-444444444442', 'KIT002', 'Non-Stick Frying Pan', 'নন-স্টিক ফ্রাইং প্যান', '24cm non-stick frying pan', '২৪ সেমি নন-স্টিক ফ্রাইং প্যান', 15.00, 29.99, 39.99, true, 35, 7, true, false, 2, 267, 64, NOW(), NOW()),
  (gen_random_uuid(), 'bc80d145-6418-4503-8630-70b3c9a6a1db', '44444444-4444-4444-4444-444444444442', 'KIT003', 'Kitchen Knife Set', 'রান্নাঘরের ছুরির সেট', '5-piece stainless steel knife set', '৫-টুকরো স্টেইনলেস স্টিল ছুরির সেট', 20.00, 39.99, 49.99, true, 28, 5, true, false, 3, 234, 52, NOW(), NOW()),

  -- HOME & LIVING - Bathroom
  (gen_random_uuid(), 'bc80d145-6418-4503-8630-70b3c9a6a1db', '44444444-4444-4444-4444-444444444443', 'BTH001', 'Bath Towels Set', 'বাথ তোয়ালে সেট', '4-piece 100% cotton bath towels', '৪-টুকরো ১০০% কটন বাথ তোয়ালে', 18.00, 34.99, 44.99, true, 40, 8, true, false, 1, 189, 42, NOW(), NOW()),
  (gen_random_uuid(), 'bc80d145-6418-4503-8630-70b3c9a6a1db', '44444444-4444-4444-4444-444444444443', 'BTH002', 'Shower Gel (500ml)', 'শাওয়ার জেল (৫০০মিলি)', 'Refreshing shower gel with natural extracts', 'প্রাকৃতিক নির্যাস সহ তরতাজা শাওয়ার জেল', 4.00, 8.99, 11.99, true, 65, 15, true, false, 2, 156, 38, NOW(), NOW()),

  -- HEALTH & BEAUTY - Skincare
  (gen_random_uuid(), 'bc80d145-6418-4503-8630-70b3c9a6a1db', '55555555-5555-5555-5555-555555555552', 'SKN001', 'Face Moisturizer', 'মুখের ময়েশ্চারাইজার', 'Hydrating face moisturizer for all skin types', 'সকল প্রকার ত্বকের জন্য হাইড্রেটিং মুখের ময়েশ্চারাইজার', 8.00, 15.99, 19.99, true, 70, 15, true, false, 1, 345, 78, NOW(), NOW()),
  (gen_random_uuid(), 'bc80d145-6418-4503-8630-70b3c9a6a1db', '55555555-5555-5555-5555-555555555552', 'SKN002', 'Vitamin C Serum', 'ভিটামিন সি সিরাম', 'Brightening vitamin C serum', 'উজ্জ্বলতাবর্ধক ভিটামিন সি সিরাম', 12.00, 24.99, 29.99, true, 45, 10, true, true, 2, 267, 62, NOW(), NOW()),
  (gen_random_uuid(), 'bc80d145-6418-4503-8630-70b3c9a6a1db', '55555555-5555-5555-5555-555555555552', 'SKN003', 'Sunscreen SPF 50', 'সানস্ক্রিন SPF ৫০', 'Broad spectrum SPF 50+ sunscreen', 'ব্রোড স্পেকট্রাম SPF ৫০+ সানস্ক্রিন', 6.00, 12.99, 16.99, true, 55, 12, true, false, 3, 234, 54, NOW(), NOW()),

  -- HEALTH & BEAUTY - Hair Care
  (gen_random_uuid(), 'bc80d145-6418-4503-8630-70b3c9a6a1db', '55555555-5555-5555-5555-555555555553', 'HAR001', 'Shampoo (400ml)', 'শ্যাম্পু (৪০০মিলি)', 'Nourishing shampoo for damaged hair', 'ক্ষতিগ্রস্ত চুলের জন্য পুষ্টিকর শ্যাম্পু', 5.00, 9.99, 12.99, true, 80, 18, true, false, 1, 289, 68, NOW(), NOW()),
  (gen_random_uuid(), 'bc80d145-6418-4503-8630-70b3c9a6a1db', '55555555-5555-5555-5555-555555555553', 'HAR002', 'Hair Conditioner', 'হেয়ার কন্ডিশনার', 'Deep conditioning treatment', 'গভীর কন্ডিশনিং ট্রিটমেন্ট', 5.00, 9.99, 12.99, true, 75, 16, true, false, 2, 256, 58, NOW(), NOW()),
  (gen_random_uuid(), 'bc80d145-6418-4503-8630-70b3c9a6a1db', '55555555-5555-5555-5555-555555555553', 'HAR003', 'Hair Dryer', 'হেয়ার ড্রায়ার', 'Ionic hair dryer with multiple heat settings', 'একাধিক তাপ সেটিং সহ আয়নিক হেয়ার ড্রায়ার', 25.00, 49.99, 64.99, true, 25, 5, true, false, 3, 189, 42, NOW(), NOW()),

  -- BEVERAGES - Soft Drinks
  (gen_random_uuid(), 'bc80d145-6418-4503-8630-70b3c9a6a1db', '66666666-6666-6666-6666-666666666662', 'SFT001', 'Soft Drink (1.5L)', 'শীতল পানীয় (১.৫ লি)', 'Refreshing carbonated soft drink', 'তরতাজা কার্বনেটেড শীতল পানীয়', 1.00, 1.99, 2.49, true, 200, 30, true, false, 1, 567, 145, NOW(), NOW()),
  (gen_random_uuid(), 'bc80d145-6418-4503-8630-70b3c9a6a1db', '66666666-6666-6666-6666-666666666662', 'SFT002', 'Energy Drink (500ml)', 'এনার্জি ড্রিঙ্ক (৫০০মিলি)', 'High energy sports drink', 'উচ্চ শক্তির ক্রীড়া পানীয়', 1.50, 2.99, 3.99, true, 150, 25, true, false, 2, 423, 98, NOW(), NOW()),

  -- BEVERAGES - Tea & Coffee
  (gen_random_uuid(), 'bc80d145-6418-4503-8630-70b3c9a6a1db', '66666666-6666-6666-6666-666666666663', 'TEA001', 'Black Tea (500g)', 'কালো চা (৫০০ গ্রাম)', 'Premium quality black tea', 'প্রিমিয়াম মানের কালো চা', 8.00, 14.99, 18.99, true, 80, 15, true, true, 1, 345, 76, NOW(), NOW()),
  (gen_random_uuid(), 'bc80d145-6418-4503-8630-70b3c9a6a1db', '66666666-6666-6666-6666-666666666663', 'TEA002', 'Green Tea (400g)', 'সবুজ চা (৪০০ গ্রাম)', 'Organic green tea leaves', 'জৈব সবুজ চা পাতা', 10.00, 18.99, 23.99, true, 60, 12, true, false, 2, 289, 62, NOW(), NOW()),
  (gen_random_uuid(), 'bc80d145-6418-4503-8630-70b3c9a6a1db', '66666666-6666-6666-6666-666666666663', 'COF001', 'Coffee Beans (500g)', 'কফি বিনস (৫০০ গ্রাম)', 'Premium roasted coffee beans', 'প্রিমিয়াম ভাজা কফি বিনস', 12.00, 22.99, 27.99, true, 70, 14, true, false, 3, 312, 68, NOW(), NOW()),
  (gen_random_uuid(), 'bc80d145-6418-4503-8630-70b3c9a6a1db', '66666666-6666-6666-6666-666666666663', 'COF002', 'Instant Coffee (200g)', 'তাত্ক্ষণিক কফি (২০০ গ্রাম)', 'Rich and smooth instant coffee', 'সমৃদ্ধ ও মসৃণ তাত্ক্ষণিক কফি', 6.00, 11.99, 14.99, true, 90, 18, true, false, 4, 267, 58, NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

-- =====================================================
-- COMPLETION MESSAGE & VERIFICATION
-- =====================================================

-- Select count of inserted products
SELECT 'Total Products: ' || COUNT(*) as message FROM products WHERE tenant_id = 'bc80d145-6418-4503-8630-70b3c9a6a1db';

-- Select count of inserted categories
SELECT 'Total Categories: ' || COUNT(*) as message FROM categories WHERE tenant_id = 'bc80d145-6418-4503-8630-70b3c9a6a1db';

-- Show products by category
SELECT
  c.name_en as category,
  COUNT(p.id) as product_count,
  MIN(p.price) as min_price,
  MAX(p.price) as max_price
FROM categories c
LEFT JOIN products p ON c.id = p.category_id
WHERE c.tenant_id = 'bc80d145-6418-4503-8630-70b3c9a6a1db'
GROUP BY c.id, c.name_en
ORDER BY c.display_order;

-- Show featured products
SELECT name_en, name_bn, price, stock_quantity
FROM products
WHERE tenant_id = 'bc80d145-6418-4503-8630-70b3c9a6a1db' AND is_featured = true
ORDER BY price DESC;
