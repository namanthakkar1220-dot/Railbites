-- Drop tables if they exist to keep it clean for seeding
DROP TABLE IF EXISTS public.order_items CASCADE;
DROP TABLE IF EXISTS public.orders CASCADE;
DROP TABLE IF EXISTS public.menu_items CASCADE;
DROP TABLE IF EXISTS public.restaurants CASCADE;

-- 1. Restaurants Table
CREATE TABLE public.restaurants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    rating NUMERIC(3,1),
    delivery_station TEXT NOT NULL,
    delivery_time TEXT,
    cuisine TEXT,
    is_veg BOOLEAN DEFAULT false,
    image TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 2. Menu Items Table
CREATE TABLE public.menu_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    restaurant_id UUID REFERENCES public.restaurants(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    price INTEGER NOT NULL,
    description TEXT,
    is_veg BOOLEAN DEFAULT true,
    image TEXT,
    category TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 3. Orders Table
CREATE TABLE public.orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    pnr TEXT,
    train_number TEXT,
    train_name TEXT,
    station_code TEXT,
    station_name TEXT,
    total_amount INTEGER NOT NULL,
    status TEXT DEFAULT 'Order Received',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 4. Order Items Table
CREATE TABLE public.order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE,
    menu_item_id UUID REFERENCES public.menu_items(id) ON DELETE SET NULL,
    quantity INTEGER NOT NULL DEFAULT 1,
    price_at_time INTEGER NOT NULL,
    name_at_time TEXT NOT NULL
);

-- Turn on RLS
ALTER TABLE public.restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public profiles are viewable by everyone." ON public.restaurants FOR SELECT USING (true);
CREATE POLICY "Public menus are viewable by everyone." ON public.menu_items FOR SELECT USING (true);
CREATE POLICY "Users can view their own orders." ON public.orders FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own orders." ON public.orders FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can view their own order items." ON public.order_items FOR SELECT USING (EXISTS (SELECT 1 FROM public.orders WHERE orders.id = order_items.order_id AND orders.user_id = auth.uid()));
CREATE POLICY "Users can insert their own order items." ON public.order_items FOR INSERT WITH CHECK (EXISTS (SELECT 1 FROM public.orders WHERE orders.id = order_items.order_id AND orders.user_id = auth.uid()));

-- Insert Data
INSERT INTO public.restaurants (id, name, rating, delivery_station, delivery_time, cuisine, is_veg, image) VALUES 
('a0000000-0000-0000-0000-000000000001', 'Spice Junction', 4.5, 'Kanpur Central', '25 min', 'North Indian, Mughlai', false, 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400&h=300&fit=crop'),
('a0000000-0000-0000-0000-000000000002', 'South Express Kitchen', 4.3, 'Gaya Junction', '30 min', 'South Indian', true, 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400&h=300&fit=crop'),
('a0000000-0000-0000-0000-000000000003', 'Royal Biryani House', 4.7, 'Allahabad Junction', '20 min', 'Biryani, Kebabs', false, 'https://foodish-api.com/images/biryani/biryani13.jpg'),
('a0000000-0000-0000-0000-000000000004', 'Dominos Pizza', 4.2, 'Mughal Sarai', '35 min', 'Italian, Fast Food', false, 'https://foodish-api.com/images/pizza/pizza54.jpg'),
('a0000000-0000-0000-0000-000000000005', 'Chai & Snacks Co.', 4.6, 'Kanpur Central', '15 min', 'Snacks, Beverages', true, 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=300&fit=crop'),
('a0000000-0000-0000-0000-000000000006', 'Tandoori Nights', 4.4, 'Asansol Junction', '28 min', 'Tandoori, North Indian', false, 'https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?w=400&h=300&fit=crop'),
('a0000000-0000-0000-0000-000000000007', 'Dragon Bowl', 4.1, 'Allahabad Junction', '25 min', 'Chinese, Thai', false, 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400&h=300&fit=crop'),
('a0000000-0000-0000-0000-000000000008', 'Dosa Factory', 4.5, 'Dhanbad Junction', '18 min', 'South Indian, Dosa', true, 'https://foodish-api.com/images/dosa/dosa6.jpg'),
('a0000000-0000-0000-0000-000000000009', 'Bombay Street Eats', 4.3, 'Mumbai Central', '22 min', 'Street Food, Chaat', true, 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400&h=300&fit=crop'),
('a0000000-0000-0000-0000-000000000010', 'Haldirams', 4.4, 'Howrah Junction', '20 min', 'North Indian, Sweets', true, 'https://images.unsplash.com/photo-1512152272829-e3139592d56f?w=400&h=300&fit=crop'),
('a0000000-0000-0000-0000-000000000011', 'Punjab Da Dhaba', 4.6, 'New Delhi', '22 min', 'Punjabi, North Indian', false, 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400&h=300&fit=crop'),
('a0000000-0000-0000-0000-000000000012', 'Sagar Ratna', 4.2, 'New Delhi', '30 min', 'South Indian, Vegetarian', true, 'https://images.unsplash.com/photo-1630383249896-424e482df921?w=400&h=300&fit=crop'),
('a0000000-0000-0000-0000-000000000013', 'Hyderabadi Dastarkhwan', 4.8, 'Sealdah', '25 min', 'Hyderabadi, Biryani', false, 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400&h=300&fit=crop'),
('a0000000-0000-0000-0000-000000000014', 'Gujarati Thali House', 4.3, 'Vadodara Junction', '20 min', 'Gujarati, Thali', true, 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&h=300&fit=crop'),
('a0000000-0000-0000-0000-000000000015', 'Coastal Catch', 4.5, 'Surat', '30 min', 'Seafood, Goan', false, 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=400&h=300&fit=crop')
ON CONFLICT DO NOTHING;

INSERT INTO public.menu_items (id, restaurant_id, name, price, description, is_veg, image, category) VALUES
('b0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'Paneer Butter Masala', 220, 'Rich and creamy paneer in tomato-butter gravy', true, 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Lunch'),
('b0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', 'Dal Makhani', 180, 'Slow cooked black lentils with butter and cream', true, 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Dinner'),
('b0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000001', 'Butter Naan', 40, 'Soft tandoori bread glazed with butter', true, 'https://images.unsplash.com/photo-1567337710282-00832b415979?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Lunch'),
('b0000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000001', 'Chole Bhature', 150, 'Spicy chickpea curry with deep-fried bread', true, 'https://foodish-api.com/images/burger/burger40.jpg?w=300&h=200&fit=crop', 'Breakfast'),
('b0000000-0000-0000-0000-000000000005', 'a0000000-0000-0000-0000-000000000001', 'Mughlai Chicken', 300, 'Creamy chicken in rich cashew-based gravy', false, 'https://foodish-api.com/images/butter-chicken/butter-chicken9.jpg?w=300&h=200&fit=crop', 'Dinner'),
('b0000000-0000-0000-0000-000000000006', 'a0000000-0000-0000-0000-000000000001', 'Mutton Rogan Josh', 350, 'Tender mutton in aromatic Kashmiri spices', false, 'https://foodish-api.com/images/butter-chicken/butter-chicken5.jpg?w=300&h=200&fit=crop', 'Dinner'),
('b0000000-0000-0000-0000-000000000007', 'a0000000-0000-0000-0000-000000000001', 'Veg Thali', 220, 'Assorted complete meal with subzi, dal, rice, roti', true, 'https://images.unsplash.com/photo-1626132647523-66f5bf380027?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Lunch'),
('b0000000-0000-0000-0000-000000000008', 'a0000000-0000-0000-0000-000000000001', 'Rajma Chawal', 160, 'Kidney bean curry with steamed rice', true, 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Lunch'),
('b0000000-0000-0000-0000-000000000009', 'a0000000-0000-0000-0000-000000000001', 'Jeera Rice', 120, 'Basmati rice tempered with cumin seeds', true, 'https://foodish-api.com/images/rice/rice8.jpg?w=300&h=200&fit=crop', 'Dinner'),
('b0000000-0000-0000-0000-000000000010', 'a0000000-0000-0000-0000-000000000001', 'Gulab Jamun', 60, 'Deep fried milk solids soaked in sugar syrup', true, 'https://foodish-api.com/images/dessert/dessert21.jpg?w=300&h=200&fit=crop', 'Sweets'),
('b0000000-0000-0000-0000-000000000011', 'a0000000-0000-0000-0000-000000000002', 'Masala Dosa', 90, 'Crispy rice crepe with spiced potato filling', true, 'https://foodish-api.com/images/dosa/dosa52.jpg?w=300&h=200&fit=crop', 'Breakfast'),
('b0000000-0000-0000-0000-000000000012', 'a0000000-0000-0000-0000-000000000002', 'Plain Dosa', 60, 'Thin and crispy rice crepe', true, 'https://foodish-api.com/images/dosa/dosa47.jpg?w=300&h=200&fit=crop', 'Breakfast'),
('b0000000-0000-0000-0000-000000000013', 'a0000000-0000-0000-0000-000000000002', 'Idli Sambar', 70, 'Steamed rice cakes with lentil soup', true, 'https://foodish-api.com/images/idli/idli2.jpg?w=300&h=200&fit=crop', 'Breakfast'),
('b0000000-0000-0000-0000-000000000014', 'a0000000-0000-0000-0000-000000000002', 'Vada Sambar', 75, 'Crispy lentil donut with sambar', true, 'https://foodish-api.com/images/burger/burger20.jpg?w=300&h=200&fit=crop', 'Snacks'),
('b0000000-0000-0000-0000-000000000015', 'a0000000-0000-0000-0000-000000000002', 'Upma', 65, 'Savory semolina porridge', true, 'https://foodish-api.com/images/rice/rice4.jpg?w=300&h=200&fit=crop', 'Breakfast'),
('b0000000-0000-0000-0000-000000000016', 'a0000000-0000-0000-0000-000000000002', 'Pongal', 80, 'Rice and lentil dish with ghee & cashews', true, 'https://foodish-api.com/images/rice/rice30.jpg?w=300&h=200&fit=crop', 'Breakfast'),
('b0000000-0000-0000-0000-000000000017', 'a0000000-0000-0000-0000-000000000002', 'South Indian Thali', 180, 'Complete meal with rice, sambar, rasam, kootu', true, 'https://images.unsplash.com/photo-1574653853027-5382a3d23a15?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Lunch'),
('b0000000-0000-0000-0000-000000000018', 'a0000000-0000-0000-0000-000000000002', 'Filter Coffee', 40, 'Traditional South Indian filter coffee', true, 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Beverages'),
('b0000000-0000-0000-0000-000000000019', 'a0000000-0000-0000-0000-000000000002', 'Curd Rice', 90, 'Cooling yogurt rice with pomegranate', true, 'https://foodish-api.com/images/rice/rice23.jpg?w=300&h=200&fit=crop', 'Dinner'),
('b0000000-0000-0000-0000-000000000020', 'a0000000-0000-0000-0000-000000000003', 'Chicken Biryani', 280, 'Fragrant basmati rice with tender chicken pieces', false, 'https://foodish-api.com/images/biryani/biryani30.jpg?w=300&h=200&fit=crop', 'Biryani'),
('b0000000-0000-0000-0000-000000000021', 'a0000000-0000-0000-0000-000000000003', 'Mutton Biryani', 350, 'Slow-cooked mutton with aromatic long-grain rice', false, 'https://foodish-api.com/images/biryani/biryani30.jpg?w=300&h=200&fit=crop', 'Biryani'),
('b0000000-0000-0000-0000-000000000022', 'a0000000-0000-0000-0000-000000000003', 'Veg Biryani', 200, 'Fragrant basmati rice with mixed vegetables', true, 'https://foodish-api.com/images/biryani/biryani50.jpg?w=300&h=200&fit=crop', 'Biryani'),
('b0000000-0000-0000-0000-000000000023', 'a0000000-0000-0000-0000-000000000003', 'Seekh Kebab', 180, 'Minced mutton skewers grilled to perfection', false, 'https://foodish-api.com/images/butter-chicken/butter-chicken11.jpg?w=300&h=200&fit=crop', 'Snacks'),
('b0000000-0000-0000-0000-000000000024', 'a0000000-0000-0000-0000-000000000003', 'Chicken Tikka', 220, 'Boneless chicken chunks marinated in spices', false, 'https://foodish-api.com/images/butter-chicken/butter-chicken3.jpg?w=300&h=200&fit=crop', 'Snacks'),
('b0000000-0000-0000-0000-000000000025', 'a0000000-0000-0000-0000-000000000003', 'Hyderabadi Dum Biryani', 300, 'Layers of basmati and meat cooked on dum', false, 'https://foodish-api.com/images/biryani/biryani54.jpg?w=300&h=200&fit=crop', 'Biryani'),
('b0000000-0000-0000-0000-000000000026', 'a0000000-0000-0000-0000-000000000003', 'Burani Raita', 60, 'Garlic flavored chilled yogurt', true, 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Lunch'),
('b0000000-0000-0000-0000-000000000027', 'a0000000-0000-0000-0000-000000000003', 'Phirni', 80, 'Creamy rice pudding with saffron', true, 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Sweets'),
('b0000000-0000-0000-0000-000000000028', 'a0000000-0000-0000-0000-000000000004', 'Margherita Pizza', 199, 'Classic cheese and tomato pizza', true, 'https://foodish-api.com/images/pizza/pizza70.jpg?w=300&h=200&fit=crop', 'Pizza'),
('b0000000-0000-0000-0000-000000000029', 'a0000000-0000-0000-0000-000000000004', 'Veggie Paradise Pizza', 249, 'Loaded with capsicum, onion, tomato, and corn', true, 'https://foodish-api.com/images/pizza/pizza78.jpg?w=300&h=200&fit=crop', 'Pizza'),
('b0000000-0000-0000-0000-000000000030', 'a0000000-0000-0000-0000-000000000004', 'Cheese Burst Pizza', 349, 'Extra cheese crust with loaded toppings', true, 'https://foodish-api.com/images/pizza/pizza59.jpg?w=300&h=200&fit=crop', 'Pizza'),
('b0000000-0000-0000-0000-000000000031', 'a0000000-0000-0000-0000-000000000004', 'Pepperoni Pizza', 399, 'Pork pepperoni slices and mozzarella', false, 'https://foodish-api.com/images/pizza/pizza71.jpg?w=300&h=200&fit=crop', 'Pizza'),
('b0000000-0000-0000-0000-000000000032', 'a0000000-0000-0000-0000-000000000004', 'Garlic Breadsticks', 109, 'Freshly baked garlic butter bread', true, 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Snacks'),
('b0000000-0000-0000-0000-000000000033', 'a0000000-0000-0000-0000-000000000004', 'Stuffed Garlic Bread', 149, 'Garlic bread stuffed with cheese and jalapenos', true, 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Snacks'),
('b0000000-0000-0000-0000-000000000034', 'a0000000-0000-0000-0000-000000000004', 'Pasta Alfredo', 179, 'Creamy white sauce penne pasta', true, 'https://foodish-api.com/images/pasta/pasta3.jpg?w=300&h=200&fit=crop', 'Lunch'),
('b0000000-0000-0000-0000-000000000035', 'a0000000-0000-0000-0000-000000000004', 'Pasta Arrabbiata', 169, 'Spicy red tomato sauce pasta', true, 'https://foodish-api.com/images/pasta/pasta6.jpg?w=300&h=200&fit=crop', 'Dinner'),
('b0000000-0000-0000-0000-000000000036', 'a0000000-0000-0000-0000-000000000004', 'Chocolate Lava Cake', 99, 'Gooey chocolate center cake', true, 'https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Desserts'),
('b0000000-0000-0000-0000-000000000037', 'a0000000-0000-0000-0000-000000000005', 'Masala Chai', 30, 'Authentic Indian spiced tea', true, 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Beverages'),
('b0000000-0000-0000-0000-000000000038', 'a0000000-0000-0000-0000-000000000005', 'Samosa (2 pcs)', 40, 'Crispy fried pastry with spiced potato filling', true, 'https://foodish-api.com/images/samosa/samosa16.jpg?w=300&h=200&fit=crop', 'Snacks'),
('b0000000-0000-0000-0000-000000000039', 'a0000000-0000-0000-0000-000000000005', 'Bread Pakora', 50, 'Batter-fried bread stuffed with potato', true, 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Snacks'),
('b0000000-0000-0000-0000-000000000040', 'a0000000-0000-0000-0000-000000000005', 'Aloo Tikki Chaat', 80, 'Potato patties topped with yogurt and chutneys', true, 'https://images.unsplash.com/photo-1512152272829-e3139592d56f?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Snacks'),
('b0000000-0000-0000-0000-000000000041', 'a0000000-0000-0000-0000-000000000005', 'Pani Puri (12 pcs)', 60, 'Crispy spherical shells with spicy water', true, 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Snacks'),
('b0000000-0000-0000-0000-000000000042', 'a0000000-0000-0000-0000-000000000005', 'Cold Coffee', 80, 'Chilled blended coffee with ice cream', true, 'https://images.unsplash.com/photo-1630383249896-424e482df921?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Beverages'),
('b0000000-0000-0000-0000-000000000043', 'a0000000-0000-0000-0000-000000000005', 'Lemon Iced Tea', 70, 'Refreshing sweet lime iced tea', true, 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Beverages'),
('b0000000-0000-0000-0000-000000000044', 'a0000000-0000-0000-0000-000000000005', 'Bun Maska', 45, 'Soft bun slathered with butter', true, 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Breakfast'),
('b0000000-0000-0000-0000-000000000045', 'a0000000-0000-0000-0000-000000000006', 'Tandoori Chicken', 350, 'Char-grilled chicken marinated in yogurt & spices', false, 'https://foodish-api.com/images/butter-chicken/butter-chicken4.jpg?w=300&h=200&fit=crop', 'Dinner'),
('b0000000-0000-0000-0000-000000000046', 'a0000000-0000-0000-0000-000000000006', 'Butter Chicken', 320, 'Chicken in creamy tomato gravy', false, 'https://foodish-api.com/images/butter-chicken/butter-chicken5.jpg?w=300&h=200&fit=crop', 'Lunch'),
('b0000000-0000-0000-0000-000000000047', 'a0000000-0000-0000-0000-000000000006', 'Paneer Tikka', 200, 'Grilled cottage cheese with spices', true, 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Snacks'),
('b0000000-0000-0000-0000-000000000048', 'a0000000-0000-0000-0000-000000000006', 'Garlic Naan', 60, 'Tandoori bread with crushed garlic', true, 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Dinner'),
('b0000000-0000-0000-0000-000000000049', 'a0000000-0000-0000-0000-000000000006', 'Chicken Afghani', 360, 'Creamy and mild roasted chicken', false, 'https://foodish-api.com/images/butter-chicken/butter-chicken15.jpg?w=300&h=200&fit=crop', 'Dinner'),
('b0000000-0000-0000-0000-000000000050', 'a0000000-0000-0000-0000-000000000006', 'Malai Kofta', 240, 'Cottage cheese dumplings in rich gravy', true, 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Lunch'),
('b0000000-0000-0000-0000-000000000051', 'a0000000-0000-0000-0000-000000000006', 'Tandoori Roti', 20, 'Whole wheat bread baked in tandoor', true, 'https://images.unsplash.com/photo-1567337710282-00832b415979?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Dinner'),
('b0000000-0000-0000-0000-000000000052', 'a0000000-0000-0000-0000-000000000006', 'Pineapple Raita', 80, 'Sweet yogurt with pineapple chunks', true, 'https://images.unsplash.com/photo-1626132647523-66f5bf380027?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Lunch'),
('b0000000-0000-0000-0000-000000000053', 'a0000000-0000-0000-0000-000000000006', 'Kheer', 90, 'Traditional rice pudding', true, 'https://foodish-api.com/images/dessert/dessert17.jpg?w=300&h=200&fit=crop', 'Sweets'),
('b0000000-0000-0000-0000-000000000054', 'a0000000-0000-0000-0000-000000000007', 'Veg Fried Rice', 150, 'Stir-fried rice with vegetables & soy sauce', true, 'https://foodish-api.com/images/rice/rice14.jpg?w=300&h=200&fit=crop', 'Lunch'),
('b0000000-0000-0000-0000-000000000055', 'a0000000-0000-0000-0000-000000000007', 'Chicken Hakka Noodles', 180, 'Wok tossed noodles with chicken and veggies', false, 'https://foodish-api.com/images/pasta/pasta30.jpg?w=300&h=200&fit=crop', 'Lunch'),
('b0000000-0000-0000-0000-000000000056', 'a0000000-0000-0000-0000-000000000007', 'Gobi Manchurian', 160, 'Crispy cauliflower tossed in soy sauce', true, 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Snacks'),
('b0000000-0000-0000-0000-000000000057', 'a0000000-0000-0000-0000-000000000007', 'Chicken Manchurian', 220, 'Indo-Chinese style chicken in tangy sauce', false, 'https://foodish-api.com/images/butter-chicken/butter-chicken18.jpg?w=300&h=200&fit=crop', 'Dinner'),
('b0000000-0000-0000-0000-000000000058', 'a0000000-0000-0000-0000-000000000007', 'Veg Spring Roll', 90, 'Crispy rolls stuffed with vegetables', true, 'https://foodish-api.com/images/samosa/samosa19.jpg?w=300&h=200&fit=crop', 'Snacks'),
('b0000000-0000-0000-0000-000000000059', 'a0000000-0000-0000-0000-000000000007', 'Schezwan Noodles', 170, 'Spicy noodles tossed in schezwan sauce', true, 'https://foodish-api.com/images/pasta/pasta9.jpg?w=300&h=200&fit=crop', 'Dinner'),
('b0000000-0000-0000-0000-000000000060', 'a0000000-0000-0000-0000-000000000007', 'Hot & Sour Soup', 110, 'Spicy and tangy thick veg soup', true, 'https://images.unsplash.com/photo-1574653853027-5382a3d23a15?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Snacks'),
('b0000000-0000-0000-0000-000000000061', 'a0000000-0000-0000-0000-000000000007', 'Chilli Chicken', 250, 'Spicy diced chicken tossed with capsicum', false, 'https://foodish-api.com/images/butter-chicken/butter-chicken6.jpg?w=300&h=200&fit=crop', 'Dinner'),
('b0000000-0000-0000-0000-000000000062', 'a0000000-0000-0000-0000-000000000007', 'Sweet Corn Soup', 100, 'Creamy corn soup', true, 'https://foodish-api.com/images/dessert/dessert25.jpg?w=300&h=200&fit=crop', 'Snacks'),
('b0000000-0000-0000-0000-000000000063', 'a0000000-0000-0000-0000-000000000008', 'Plain Dosa', 60, 'Thin crispy rice crepe', true, 'https://foodish-api.com/images/dosa/dosa58.jpg?w=300&h=200&fit=crop', 'Breakfast'),
('b0000000-0000-0000-0000-000000000064', 'a0000000-0000-0000-0000-000000000008', 'Masala Dosa', 90, 'Dosa with spiced potato filling', true, 'https://foodish-api.com/images/dosa/dosa72.jpg?w=300&h=200&fit=crop', 'Breakfast'),
('b0000000-0000-0000-0000-000000000065', 'a0000000-0000-0000-0000-000000000008', 'Mysore Masala Dosa', 110, 'Spicy chutney dosa with potato filling', true, 'https://foodish-api.com/images/dosa/dosa9.jpg?w=300&h=200&fit=crop', 'Breakfast'),
('b0000000-0000-0000-0000-000000000066', 'a0000000-0000-0000-0000-000000000008', 'Rava Dosa', 90, 'Semolina-based crispy crepe', true, 'https://foodish-api.com/images/dosa/dosa50.jpg?w=300&h=200&fit=crop', 'Dinner'),
('b0000000-0000-0000-0000-000000000067', 'a0000000-0000-0000-0000-000000000008', 'Onion Rava Dosa', 100, 'Crispy rava dosa packed with onions', true, 'https://foodish-api.com/images/dosa/dosa26.jpg?w=300&h=200&fit=crop', 'Dinner'),
('b0000000-0000-0000-0000-000000000068', 'a0000000-0000-0000-0000-000000000008', 'Medu Vada (2 pcs)', 60, 'Crispy urad dal fritters with chutney', true, 'https://foodish-api.com/images/burger/burger29.jpg?w=300&h=200&fit=crop', 'Snacks'),
('b0000000-0000-0000-0000-000000000069', 'a0000000-0000-0000-0000-000000000008', 'Cheese Dosa', 130, 'Dosa loaded with melted cheese', true, 'https://foodish-api.com/images/dosa/dosa48.jpg?w=300&h=200&fit=crop', 'Lunch'),
('b0000000-0000-0000-0000-000000000070', 'a0000000-0000-0000-0000-000000000008', 'Tomato Uttapam', 90, 'Thick pancake topped with tomatoes', true, 'https://foodish-api.com/images/dosa/dosa12.jpg?w=300&h=200&fit=crop', 'Breakfast'),
('b0000000-0000-0000-0000-000000000071', 'a0000000-0000-0000-0000-000000000009', 'Pav Bhaji', 100, 'Spiced mashed veggies with buttery bread', true, 'https://foodish-api.com/images/burger/burger75.jpg?w=300&h=200&fit=crop', 'Snacks'),
('b0000000-0000-0000-0000-000000000072', 'a0000000-0000-0000-0000-000000000009', 'Vada Pav', 40, 'Mumbai favorite potato fritter burger', true, 'https://foodish-api.com/images/burger/burger50.jpg?w=300&h=200&fit=crop', 'Snacks'),
('b0000000-0000-0000-0000-000000000073', 'a0000000-0000-0000-0000-000000000009', 'Bhel Puri', 50, 'Puffed rice mix with tangy chutneys', true, 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Snacks'),
('b0000000-0000-0000-0000-000000000074', 'a0000000-0000-0000-0000-000000000009', 'Pani Puri', 45, 'Sweet and spicy water balls', true, 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Snacks'),
('b0000000-0000-0000-0000-000000000075', 'a0000000-0000-0000-0000-000000000009', 'Sev Puri', 60, 'Flat puris loaded with potato and sev', true, 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Snacks'),
('b0000000-0000-0000-0000-000000000076', 'a0000000-0000-0000-0000-000000000009', 'Misal Pav', 110, 'Spicy sprout curry with bread', true, 'https://foodish-api.com/images/burger/burger67.jpg?w=300&h=200&fit=crop', 'Breakfast'),
('b0000000-0000-0000-0000-000000000077', 'a0000000-0000-0000-0000-000000000009', 'Cutting Chai', 20, 'Mumbai-style half cup tea', true, 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Beverages'),
('b0000000-0000-0000-0000-000000000078', 'a0000000-0000-0000-0000-000000000009', 'Kanda Poha', 60, 'Flattened rice tempered with onions', true, 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Breakfast'),
('b0000000-0000-0000-0000-000000000079', 'a0000000-0000-0000-0000-000000000010', 'Gulab Jamun', 60, 'Classic milk solid sweet', true, 'https://foodish-api.com/images/dessert/dessert15.jpg?w=300&h=200&fit=crop', 'Sweets'),
('b0000000-0000-0000-0000-000000000080', 'a0000000-0000-0000-0000-000000000010', 'Rasgulla', 70, 'Spongy cottage cheese balls', true, 'https://foodish-api.com/images/dessert/dessert28.jpg?w=300&h=200&fit=crop', 'Sweets'),
('b0000000-0000-0000-0000-000000000081', 'a0000000-0000-0000-0000-000000000010', 'Jalebi', 80, 'Crispy spirals in sugar syrup', true, 'https://foodish-api.com/images/dessert/dessert6.jpg?w=300&h=200&fit=crop', 'Sweets'),
('b0000000-0000-0000-0000-000000000082', 'a0000000-0000-0000-0000-000000000010', 'Kaju Katli', 250, 'Premium cashew fudge box', true, 'https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Sweets'),
('b0000000-0000-0000-0000-000000000083', 'a0000000-0000-0000-0000-000000000010', 'Chole Bhature', 160, 'Signature Haldiram chole with 2 bhature', true, 'https://foodish-api.com/images/burger/burger24.jpg?w=300&h=200&fit=crop', 'Lunch'),
('b0000000-0000-0000-0000-000000000084', 'a0000000-0000-0000-0000-000000000010', 'Raj Kachori', 120, 'King of all kachoris loaded with yogurt', true, 'https://foodish-api.com/images/samosa/samosa4.jpg?w=300&h=200&fit=crop', 'Snacks'),
('b0000000-0000-0000-0000-000000000085', 'a0000000-0000-0000-0000-000000000010', 'Special Deluxe Thali', 300, 'Shahi paneer, dal makhani, pulao, paratha, sweet', true, 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Lunch'),
('b0000000-0000-0000-0000-000000000086', 'a0000000-0000-0000-0000-000000000010', 'Lassi', 80, 'Thick sweet yogurt drink', true, 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Beverages'),
('b0000000-0000-0000-0000-000000000087', 'a0000000-0000-0000-0000-000000000011', 'Sarson Da Saag & Makki Roti', 180, 'Mustard greens with cornmeal flatbread', true, 'https://images.unsplash.com/photo-1512152272829-e3139592d56f?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Dinner'),
('b0000000-0000-0000-0000-000000000088', 'a0000000-0000-0000-0000-000000000011', 'Butter Chicken', 280, 'Tender chicken in creamy tomato gravy', false, 'https://foodish-api.com/images/butter-chicken/butter-chicken17.jpg?w=300&h=200&fit=crop', 'Dinner'),
('b0000000-0000-0000-0000-000000000089', 'a0000000-0000-0000-0000-000000000011', 'Dal Makhani', 160, 'Black lentils slow-cooked with cream', true, 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Lunch'),
('b0000000-0000-0000-0000-000000000090', 'a0000000-0000-0000-0000-000000000011', 'Amritsari Kulcha', 90, 'Crispy stuffed flatbread', true, 'https://images.unsplash.com/photo-1630383249896-424e482df921?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Lunch'),
('b0000000-0000-0000-0000-000000000091', 'a0000000-0000-0000-0000-000000000011', 'Chicken Patiala', 310, 'Spicy chicken curry wrapped in omelette', false, 'https://foodish-api.com/images/butter-chicken/butter-chicken15.jpg?w=300&h=200&fit=crop', 'Dinner'),
('b0000000-0000-0000-0000-000000000092', 'a0000000-0000-0000-0000-000000000011', 'Lassi (Large)', 70, 'Thick Punjabi-style sweet yogurt drink', true, 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Beverages'),
('b0000000-0000-0000-0000-000000000093', 'a0000000-0000-0000-0000-000000000011', 'Paneer Lababdar', 240, 'Paneer in rich tomato and onion gravy', true, 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Lunch'),
('b0000000-0000-0000-0000-000000000094', 'a0000000-0000-0000-0000-000000000011', 'Tandoori Roti', 25, 'Whole wheat bread baked in clay oven', true, 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Dinner'),
('b0000000-0000-0000-0000-000000000095', 'a0000000-0000-0000-0000-000000000012', 'Uttapam', 100, 'Thick rice pancake topped with veggies', true, 'https://foodish-api.com/images/dosa/dosa20.jpg?w=300&h=200&fit=crop', 'Breakfast'),
('b0000000-0000-0000-0000-000000000096', 'a0000000-0000-0000-0000-000000000012', 'Masala Dosa', 110, 'Classic potato filled savory crepe', true, 'https://foodish-api.com/images/dosa/dosa51.jpg?w=300&h=200&fit=crop', 'Lunch'),
('b0000000-0000-0000-0000-000000000097', 'a0000000-0000-0000-0000-000000000012', 'Pongal', 80, 'Rice and lentil dish with ghee & cashews', true, 'https://foodish-api.com/images/rice/rice24.jpg?w=300&h=200&fit=crop', 'Breakfast'),
('b0000000-0000-0000-0000-000000000098', 'a0000000-0000-0000-0000-000000000012', 'Mini Tiffin Combo', 150, 'Mini idli, vada, dosa with sambar & chutney', true, 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Combos'),
('b0000000-0000-0000-0000-000000000099', 'a0000000-0000-0000-0000-000000000012', 'Rasam Vada', 90, 'Crispy vadas soaked in spicy rasam', true, 'https://foodish-api.com/images/burger/burger51.jpg?w=300&h=200&fit=crop', 'Snacks'),
('b0000000-0000-0000-0000-000000000100', 'a0000000-0000-0000-0000-000000000012', 'Filter Coffee', 50, 'Authentic frothy South Indian coffee', true, 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Beverages'),
('b0000000-0000-0000-0000-000000000101', 'a0000000-0000-0000-0000-000000000012', 'Upma', 70, 'Semolina dish loaded with nuts and veggies', true, 'https://foodish-api.com/images/rice/rice30.jpg?w=300&h=200&fit=crop', 'Breakfast'),
('b0000000-0000-0000-0000-000000000102', 'a0000000-0000-0000-0000-000000000012', 'Paper Dosa', 120, 'Extra thin and crispy dosa', true, 'https://foodish-api.com/images/dosa/dosa34.jpg?w=300&h=200&fit=crop', 'Dinner'),
('b0000000-0000-0000-0000-000000000103', 'a0000000-0000-0000-0000-000000000013', 'Hyderabadi Dum Biryani', 320, 'Slow-cooked layered biryani with tender meat', false, 'https://foodish-api.com/images/biryani/biryani10.jpg?w=300&h=200&fit=crop', 'Biryani'),
('b0000000-0000-0000-0000-000000000104', 'a0000000-0000-0000-0000-000000000013', 'Chicken 65', 210, 'Spicy, deep-fried chicken starter', false, 'https://foodish-api.com/images/butter-chicken/butter-chicken6.jpg?w=300&h=200&fit=crop', 'Snacks'),
('b0000000-0000-0000-0000-000000000105', 'a0000000-0000-0000-0000-000000000013', 'Haleem', 250, 'Slow-cooked meat and wheat pottage', false, 'https://images.unsplash.com/photo-1567337710282-00832b415979?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Dinner'),
('b0000000-0000-0000-0000-000000000106', 'a0000000-0000-0000-0000-000000000013', 'Double Ka Meetha', 100, 'Hyderabadi bread pudding with saffron', true, 'https://images.unsplash.com/photo-1626132647523-66f5bf380027?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Desserts'),
('b0000000-0000-0000-0000-000000000107', 'a0000000-0000-0000-0000-000000000013', 'Mirchi Ka Salan', 150, 'Green chillies in peanut-sesame gravy', true, 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Lunch'),
('b0000000-0000-0000-0000-000000000108', 'a0000000-0000-0000-0000-000000000013', 'Mutton Kheema', 340, 'Minced mutton curry with peas', false, 'https://foodish-api.com/images/butter-chicken/butter-chicken11.jpg?w=300&h=200&fit=crop', 'Dinner'),
('b0000000-0000-0000-0000-000000000109', 'a0000000-0000-0000-0000-000000000013', 'Veg Biryani', 220, 'Aromatic layered rice with rich veggies', true, 'https://foodish-api.com/images/biryani/biryani14.jpg?w=300&h=200&fit=crop', 'Biryani'),
('b0000000-0000-0000-0000-000000000110', 'a0000000-0000-0000-0000-000000000013', 'Mutton Shikampur', 280, 'Melt-in-mouth mutton patties', false, 'https://foodish-api.com/images/butter-chicken/butter-chicken15.jpg?w=300&h=200&fit=crop', 'Snacks'),
('b0000000-0000-0000-0000-000000000111', 'a0000000-0000-0000-0000-000000000014', 'Maharaja Gujarati Thali', 350, 'Farsan, 3 sabzi, dal, kadhi, rotli, puri, sweets', true, 'https://images.unsplash.com/photo-1574653853027-5382a3d23a15?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Lunch'),
('b0000000-0000-0000-0000-000000000112', 'a0000000-0000-0000-0000-000000000014', 'Regular Thali', 250, 'Full thali with dal, kadhi, rotli, rice', true, 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Dinner'),
('b0000000-0000-0000-0000-000000000113', 'a0000000-0000-0000-0000-000000000014', 'Dhokla', 60, 'Steamed chickpea flour cake with tempering', true, 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Snacks'),
('b0000000-0000-0000-0000-000000000114', 'a0000000-0000-0000-0000-000000000014', 'Khandvi', 70, 'Thin gram flour rolls with coconut garnish', true, 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Snacks'),
('b0000000-0000-0000-0000-000000000115', 'a0000000-0000-0000-0000-000000000014', 'Shrikhand', 80, 'Sweet strained yogurt with saffron & cardamom', true, 'https://foodish-api.com/images/dessert/dessert15.jpg?w=300&h=200&fit=crop', 'Sweets'),
('b0000000-0000-0000-0000-000000000116', 'a0000000-0000-0000-0000-000000000014', 'Undhiyu', 180, 'Mixed vegetable dish from Surat', true, 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Lunch'),
('b0000000-0000-0000-0000-000000000117', 'a0000000-0000-0000-0000-000000000014', 'Thepla', 50, 'Spiced fenugreek flatbread (3 pieces)', true, 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Breakfast'),
('b0000000-0000-0000-0000-000000000118', 'a0000000-0000-0000-0000-000000000014', 'Chaas', 40, 'Spiced buttermilk cooler', true, 'https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Beverages'),
('b0000000-0000-0000-0000-000000000119', 'a0000000-0000-0000-0000-000000000015', 'Fish Curry Rice', 250, 'Authentic Goan fish curry with steamed rice', false, 'https://foodish-api.com/images/rice/rice5.jpg?w=300&h=200&fit=crop', 'Lunch'),
('b0000000-0000-0000-0000-000000000120', 'a0000000-0000-0000-0000-000000000015', 'Prawn Fry', 300, 'Crispy masala-fried prawns', false, 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Snacks'),
('b0000000-0000-0000-0000-000000000121', 'a0000000-0000-0000-0000-000000000015', 'Crab Xec Xec', 400, 'Goan crab curry with roasted coconut spices', false, 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Dinner'),
('b0000000-0000-0000-0000-000000000122', 'a0000000-0000-0000-0000-000000000015', 'Goan Veg Xacuti', 180, 'Mixed veggies in roasted coconut-spice gravy', true, 'https://images.unsplash.com/photo-1512152272829-e3139592d56f?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Dinner'),
('b0000000-0000-0000-0000-000000000123', 'a0000000-0000-0000-0000-000000000015', 'Bebinca', 120, 'Traditional Goan layered coconut pudding', true, 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Desserts'),
('b0000000-0000-0000-0000-000000000124', 'a0000000-0000-0000-0000-000000000015', 'Surmai Fry', 350, 'Kingfish shallow fried with semolina', false, 'https://images.unsplash.com/photo-1630383249896-424e482df921?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Snacks'),
('b0000000-0000-0000-0000-000000000125', 'a0000000-0000-0000-0000-000000000015', 'Chicken Cafreal', 290, 'Chicken robustly spiced in green gravy', false, 'https://foodish-api.com/images/butter-chicken/butter-chicken3.jpg?w=300&h=200&fit=crop', 'Lunch'),
('b0000000-0000-0000-0000-000000000126', 'a0000000-0000-0000-0000-000000000015', 'Sol Kadhi', 60, 'Kokum infused coconut milk digestive drink', true, 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400&h=300&fit=crop?w=300&h=200&fit=crop', 'Beverages')
ON CONFLICT DO NOTHING;
