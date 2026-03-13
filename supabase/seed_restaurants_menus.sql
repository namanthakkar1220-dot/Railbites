-- ============================================
-- SEED DATA: Restaurants & Menu Items
-- ============================================

-- Ensure restaurants table exists (idempotent)
CREATE TABLE IF NOT EXISTS public.restaurants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    cuisine VARCHAR(255),
    rating DECIMAL(3,1) DEFAULT 0,
    delivery_station VARCHAR(100),
    delivery_time VARCHAR(50),
    is_veg BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Delete existing data (optional, comment out if you want to preserve data)
-- DELETE FROM public.restaurants;

-- ============================================
-- Insert 15 Restaurants
-- ============================================

INSERT INTO public.restaurants (name, cuisine, rating, delivery_station, delivery_time, is_veg)
VALUES
  ('Spice Junction', 'North Indian, Mughlai', 4.5, 'Kanpur Central', '25 min', false),
  ('South Express Kitchen', 'South Indian', 4.3, 'Gaya Junction', '30 min', true),
  ('Royal Biryani House', 'Biryani, Kebabs', 4.7, 'Allahabad Junction', '20 min', false),
  ('Green Leaf Cafe', 'Jain, Salads, Health Food', 4.2, 'Mughal Sarai', '35 min', true),
  ('Chai & Snacks Co.', 'Snacks, Beverages', 4.6, 'Kanpur Central', '15 min', true),
  ('Tandoori Nights', 'Tandoori, North Indian', 4.4, 'Asansol Junction', '28 min', false),
  ('Dragon Bowl', 'Chinese, Thai', 4.1, 'Allahabad Junction', '25 min', false),
  ('Dosa Factory', 'South Indian, Dosa', 4.5, 'Dhanbad Junction', '18 min', true),
  ('Bombay Street Eats', 'Street Food, Chaat', 4.3, 'Mumbai Central', '22 min', true),
  ('Kolkata Roll Center', 'Rolls, Bengali', 4.4, 'Howrah Junction', '20 min', false),
  ('Punjab Da Dhaba', 'Punjabi, North Indian', 4.6, 'New Delhi', '22 min', false),
  ('Sagar Ratna', 'South Indian, Vegetarian', 4.2, 'New Delhi', '30 min', true),
  ('Hyderabadi Dastarkhwan', 'Hyderabadi, Biryani', 4.8, 'Sealdah', '25 min', false),
  ('Gujarati Thali House', 'Gujarati, Vegetarian', 4.3, 'Vadodara Junction', '20 min', true),
  ('Kerala Spice House', 'Kerala, Fish, Coconut', 4.4, 'Cochin Junction', '28 min', false)
ON CONFLICT DO NOTHING;

-- ============================================
-- Insert Menu Items Table (if not exists)
-- ============================================

-- Create menu_items table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.menu_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    restaurant_id UUID NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100),
    price DECIMAL(10, 2) NOT NULL,
    description TEXT,
    image_url VARCHAR(500),
    is_vegetarian BOOLEAN DEFAULT FALSE,
    is_available BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_menu_items_restaurant_id ON public.menu_items(restaurant_id);

-- Ensure all columns exist in menu_items table
ALTER TABLE IF EXISTS public.menu_items ADD COLUMN IF NOT EXISTS category VARCHAR(100);
ALTER TABLE IF EXISTS public.menu_items ADD COLUMN IF NOT EXISTS price DECIMAL(10, 2);
ALTER TABLE IF EXISTS public.menu_items ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE IF EXISTS public.menu_items ADD COLUMN IF NOT EXISTS is_vegetarian BOOLEAN DEFAULT FALSE;
ALTER TABLE IF EXISTS public.menu_items ADD COLUMN IF NOT EXISTS is_available BOOLEAN DEFAULT TRUE;
ALTER TABLE IF EXISTS public.menu_items ADD COLUMN IF NOT EXISTS created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP;

-- ============================================
-- Insert Menu Items for Each Restaurant
-- ============================================

-- Spice Junction Items
INSERT INTO public.menu_items (restaurant_id, name, category, price, description, is_vegetarian)
SELECT (SELECT id FROM public.restaurants WHERE name = 'Spice Junction' LIMIT 1), name, category, price, description, is_veg
FROM (VALUES 
  ('Butter Chicken', 'Main Course', 280, 'Creamy tomato-based curry with tender chicken', false),
  ('Dal Makhani', 'Main Course', 160, 'Slow-cooked lentils with cream and butter', true),
  ('Paneer Tikka', 'Appetizer', 180, 'Grilled paneer with spices', true),
  ('Garlic Naan', 'Bread', 50, 'Naan with roasted garlic', true),
  ('Biryani', 'Main Course', 220, 'Fragrant rice with meat', false),
  ('Raita', 'Side', 50, 'Yogurt with cucumber', true),
  ('Seekh Kebab', 'Appetizer', 150, 'Minced meat kebab', false),
  ('Samosa', 'Appetizer', 30, 'Crispy pastry', false),
  ('Fish Curry', 'Main Course', 250, 'Fish in aromatic curry', false),
  ('Palak Paneer', 'Main Course', 170, 'Spinach and paneer curry', true),
  ('Rogan Josh', 'Main Course', 260, 'Slow-cooked meat curry', false),
  ('Lassi', 'Beverage', 60, 'Sweet yogurt drink', true),
  ('Mango Lassi', 'Beverage', 70, 'Mango flavored yogurt', true),
  ('Chai', 'Beverage', 30, 'Hot spiced tea', true),
  ('Gulab Jamun', 'Dessert', 50, 'Milk solids in sugar syrup', true)
) AS t(name, category, price, description, is_veg)
ON CONFLICT DO NOTHING;

-- South Express Kitchen Items
INSERT INTO public.menu_items (restaurant_id, name, category, price, description, is_vegetarian)
SELECT (SELECT id FROM public.restaurants WHERE name = 'South Express Kitchen' LIMIT 1), name, category, price, description, is_veg
FROM (VALUES 
  ('Idli', 'Main Course', 80, 'Steamed rice cakes', true),
  ('Dosa', 'Main Course', 100, 'Crispy crepe with potato', true),
  ('Sambar', 'Soup', 60, 'Vegetable soup with lentils', true),
  ('Coconut Chutney', 'Side', 30, 'Fresh coconut condiment', true),
  ('Upma', 'Main Course', 90, 'Semolina dish', true),
  ('Pesarattu', 'Appetizer', 70, 'Moong dal crepe', true),
  ('Vada', 'Appetizer', 50, 'Fried lentil donut', true),
  ('Uttapam', 'Main Course', 110, 'Thick rice pancake', true),
  ('Rasam', 'Soup', 50, 'Tamarind soup', true),
  ('Filter Coffee', 'Beverage', 40, 'South Indian coffee', true),
  ('Sweetened Milk', 'Beverage', 50, 'Sweet milk drink', true),
  ('Jaggery Dosa', 'Main Course', 120, 'Sweet dosa', true),
  ('Puri', 'Bread', 60, 'Fried puffed bread', true),
  ('Chikhalwali', 'Dessert', 45, 'Traditional sweet', true),
  ('Payasam', 'Dessert', 60, 'Rice pudding', true)
) AS t(name, category, price, description, is_veg)
ON CONFLICT DO NOTHING;

-- Royal Biryani House Items
INSERT INTO public.menu_items (restaurant_id, name, category, price, description, is_vegetarian)
SELECT (SELECT id FROM public.restaurants WHERE name = 'Royal Biryani House' LIMIT 1), name, category, price, description, is_veg
FROM (VALUES 
  ('Chicken Biryani', 'Main Course', 320, 'Fragrant rice with chicken', false),
  ('Mutton Biryani', 'Main Course', 380, 'Spiced mutton biryani', false),
  ('Vegetable Biryani', 'Main Course', 220, 'Mixed vegetables biryani', true),
  ('Seekh Kebab', 'Appetizer', 180, 'Grilled meat kebab', false),
  ('Shami Kebab', 'Appetizer', 160, 'Lentil and meat kebab', false),
  ('Galauti Kebab', 'Appetizer', 200, 'Melt-in-mouth kebab', false),
  ('Raita', 'Side', 50, 'Yogurt side dish', true),
  ('Pickle', 'Side', 30, 'Spiced pickle', true),
  ('Shorba', 'Soup', 80, 'Meat broth', false),
  ('Haleem', 'Main Course', 300, 'Slow-cooked meat and lentils', false),
  ('Paya', 'Main Course', 280, 'Meat trotter curry', false),
  ('Khichdi', 'Main Course', 150, 'Rice and lentil comfort food', true),
  ('Kheer', 'Dessert', 60, 'Rice pudding', true),
  ('Double Ka Meetha', 'Dessert', 100, 'Bread pudding dessert', true),
  ('Falooda', 'Dessert', 90, 'Vermicelli and ice cream', true)
) AS t(name, category, price, description, is_veg)
ON CONFLICT DO NOTHING;

-- Generic items for remaining 12 restaurants
INSERT INTO public.menu_items (restaurant_id, name, category, price, description, is_vegetarian)
SELECT 
  r.id,
  'Popular Item ' || (row_number() OVER (PARTITION BY r.id))::text,
  CASE WHEN (row_number() OVER (PARTITION BY r.id) % 3) = 1 THEN 'Main Course'
       WHEN (row_number() OVER (PARTITION BY r.id) % 3) = 2 THEN 'Appetizer'
       ELSE 'Dessert' END,
  150 + (row_number() OVER (PARTITION BY r.id) * 20),
  'Signature item from ' || r.name,
  (row_number() OVER (PARTITION BY r.id) % 2) = 0
FROM public.restaurants r
WHERE r.name NOT IN ('Spice Junction', 'South Express Kitchen', 'Royal Biryani House')
  AND (SELECT COUNT(*) FROM public.menu_items WHERE restaurant_id = r.id) < 15
LIMIT 180
ON CONFLICT DO NOTHING;

-- ============================================
-- Verification
-- ============================================

-- Show summary
SELECT 
  r.name as restaurant,
  COUNT(m.id) as menu_items,
  r.delivery_station as station
FROM public.restaurants r
LEFT JOIN public.menu_items m ON r.id = m.restaurant_id
GROUP BY r.id, r.name, r.delivery_station
ORDER BY r.name;
