-- Insert sample restaurants
INSERT INTO public.restaurants (id, name, rating, delivery_station, delivery_time, cuisine, is_veg, image, price_range) VALUES
('1', 'Spice Junction', 4.5, 'Kanpur Central', '25 min', 'North Indian, Mughlai', false, 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400&h=300&fit=crop', '₹150 - ₹400'),
('2', 'South Express Kitchen', 4.3, 'Gaya Junction', '30 min', 'South Indian', true, 'https://images.unsplash.com/photo-1630383249896-424e482df921?w=400&h=300&fit=crop', '₹100 - ₹300'),
('3', 'Royal Biryani House', 4.7, 'Allahabad Junction', '20 min', 'Biryani, Kebabs', false, 'https://foodish-api.com/images/biryani/biryani6.jpg', '₹200 - ₹500'),
('4', 'Green Leaf Cafe', 4.2, 'Mughal Sarai', '35 min', 'Jain, Salads, Health Food', true, 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400&h=300&fit=crop', '₹80 - ₹250'),
('5', 'Chai & Snacks Co.', 4.6, 'Kanpur Central', '15 min', 'Snacks, Beverages', true, 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&h=300&fit=crop', '₹50 - ₹200');

-- Insert sample menu items
INSERT INTO public.menu_items (id, restaurant_id, name, price, category, is_veg, description, image) VALUES
('1', '1', 'Paneer Butter Masala', 220, 'Veg', true, 'Rich and creamy paneer in tomato-butter gravy', 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&h=300&fit=crop'),
('2', '1', 'Mutton Rogan Josh', 350, 'Non-Veg', false, 'Tender mutton in aromatic Kashmiri spices', 'https://foodish-api.com/images/butter-chicken/butter-chicken3.jpg'),
('3', '1', 'Chole Bhature', 120, 'Veg', true, 'Spicy chickpea curry with deep-fried bread', 'https://images.unsplash.com/photo-1596797038530-2c107229654b?w=400&h=300&fit=crop'),
('4', '2', 'Masala Dosa', 90, 'Veg', true, 'Crispy rice crepe with spiced potato filling', 'https://foodish-api.com/images/dosa/dosa77.jpg'),
('5', '2', 'Idli Sambar', 70, 'Veg', true, 'Steamed rice cakes with lentil soup', 'https://foodish-api.com/images/idli/idli16.jpg'),
('6', '3', 'Chicken Biryani', 280, 'Non-Veg', false, 'Fragrant basmati rice with tender chicken pieces', 'https://foodish-api.com/images/biryani/biryani38.jpg'),
('7', '3', 'Veg Biryani', 200, 'Veg', true, 'Fragrant basmati rice with mixed vegetables', 'https://foodish-api.com/images/biryani/biryani39.jpg'),
('8', '4', 'Jain Dal Fry', 150, 'Veg', true, 'No onion no garlic lentil preparation', 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=300&fit=crop'),
('9', '5', 'Samosa (2 pcs)', 60, 'Snacks', true, 'Crispy fried pastry with spiced potato filling', 'https://foodish-api.com/images/samosa/samosa7.jpg'),
('10', '5', 'Masala Chai', 30, 'Beverages', true, 'Authentic Indian spiced tea', 'https://images.unsplash.com/photo-1512152272829-e3139592d56f?w=400&h=300&fit=crop');
