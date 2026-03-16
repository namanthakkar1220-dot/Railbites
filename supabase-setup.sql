-- ============================================
-- CREATE RESTAURANTS TABLE IN SUPABASE
-- ============================================

-- Create restaurants table for storing restaurant data
Error: Failed to run sql query: ERROR: 42703: column "image_url" of relation "restaurants" does not exist LINE 37: INSERT INTO restaurants (id, name, cuisine, rating, delivery_station, delivery_time, image_url, is_veg, price_range, description) VALUES ^

-- ============================================
-- INSTRUCTIONS
-- ============================================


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
