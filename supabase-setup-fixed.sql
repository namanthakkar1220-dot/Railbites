-- ============================================
-- CREATE RESTAURANTS TABLE IN SUPABASE
-- ============================================

-- Create restaurants table for storing restaurant data
CREATE TABLE restaurants (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  cuisine TEXT NOT NULL,
  rating DECIMAL(3,2) DEFAULT 4.0,
  delivery_station TEXT NOT NULL,
  delivery_time TEXT DEFAULT '45 mins',
  image_url TEXT,
  is_veg BOOLEAN DEFAULT false,
  price_range TEXT DEFAULT '₹100 - ₹400',
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security (RLS)
ALTER TABLE restaurants ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Enable read access for all users" ON restaurants
  FOR SELECT USING (true);

CREATE POLICY "Enable insert for authenticated users" ON restaurants
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Enable update for restaurant owners" ON restaurants
  FOR UPDATE USING (auth.role() = 'authenticated');

CREATE POLICY "Enable delete for restaurant owners" ON restaurants
  FOR DELETE USING (auth.role() = 'authenticated');

-- ============================================
-- SAMPLE DATA INSERTION
-- ============================================

-- Insert some sample restaurants (you can modify these)
INSERT INTO restaurants (id, name, cuisine, rating, delivery_station, delivery_time, image_url, is_veg, price_range, description) VALUES
  (gen_random_uuid(), 'Pizza Express', 'Italian', 4.5, 'NDLS', '30-40 mins', 'https://images.unsplash.com/photo-15652967691-a4ba31a27b7e?w=400&h=300&fit=crop', false, '₹200 - ₹600', 'Authentic Italian pizzas and pasta with fresh ingredients'),
  (gen_random_uuid(), 'Burger Blast', 'Fast Food', 4.3, 'NDLS', '25-35 mins', 'https://images.unsplash.com/photo-15689030952-7d6998e675?w=400&h=300&fit=crop', false, '₹150 - ₹400', 'Juicy burgers, crispy fries, and refreshing beverages'),
  (gen_random_uuid(), 'Pasta Paradise', 'Italian', 4.6, 'NDLS', '35-45 mins', 'https://images.unsplash.com/photo-1551183050-8c82e1e0?w=400&h=300&fit=crop', false, '₹250 - ₹500', 'Traditional Italian pasta dishes with modern twist'),
  (gen_random_uuid(), 'Quick Bites', 'Fast Food', 4.2, 'NDLS', '20-30 mins', 'https://images.unsplash.com/photo-1563639220-5d3682e86b?w=400&h=300&fit=crop', false, '₹100 - ₹300', 'Quick snacks and bites for hungry travelers'),
  (gen_random_uuid(), 'The Italian Corner', 'Italian', 4.4, 'NDLS', '40-50 mins', 'https://images.unsplash.com/photo-1556991106-0ab5b?w=400&h=300&fit=crop', false, '₹300 - ₹700', 'Cozy Italian restaurant with homely atmosphere'),
  (gen_random_uuid(), 'Wraps & Rolls', 'Fast Food', 4.1, 'NDLS', '25-35 mins', 'https://images.unsplash.com/photo-15652967691-a4ba31a27b7e?w=400&h=300&fit=crop', false, '₹120 - ₹250', 'Fresh wraps and rolls with variety of fillings');

-- ============================================
-- INSTRUCTIONS
-- ============================================

1. Go to your Supabase project dashboard
2. Navigate to: SQL Editor
3. Copy and paste the above SQL code
4. Click "Run" to execute the script
5. Verify that table was created successfully
6. Check the "Table Editor" to see the data

-- ============================================
-- ALTERNATIVE: USE MOCK DATA
-- ============================================

If you don't want to set up Supabase, you can modify the Restaurants.tsx file to always use mock data:

Change line 92-94 in Restaurants.tsx from:
} else {
  // Fallback to mock data
  setRestaurants(mockRestaurants);
}

To:

} else {
  // Always use mock data for now
  setRestaurants(mockRestaurants);
  console.warn('Using mock restaurant data - Supabase restaurants table not found');
}
