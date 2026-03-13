-- Script to generate 10 unique menu items for EVERY restaurant currently in your database
-- Run this in your Supabase SQL Editor

DO $$
DECLARE
    r_record RECORD;
    item_idx INT;
    names TEXT[] := ARRAY[
        'Paneer Butter Masala', 'Margherita Pizza', 'Masala Dosa', 'Chicken Biryani', 'Veg Fried Rice', 'Butter Chicken',
        'Chole Bhature', 'Garlic Bread', 'Idli Sambar', 'Mutton Rogan Josh', 'Hakka Noodles', 'Gulab Jamun',
        'Veg Thali', 'Pasta Alfredo', 'Vada Pav', 'Tandoori Chicken', 'Chicken Manchurian', 'Rasgulla',
        'Rajma Chawal', 'Cheese Burst Pizza', 'Filter Coffee', 'Hyderabadi Biryani', 'Spring Rolls', 'Lassi'
    ];
    categories TEXT[] := ARRAY[
        'Lunch', 'Pizza', 'Breakfast', 'Biryani', 'Dinner', 'Lunch',
        'Lunch', 'Snacks', 'Breakfast', 'Dinner', 'Dinner', 'Desserts',
        'Lunch', 'Dinner', 'Snacks', 'Dinner', 'Dinner', 'Desserts',
        'Lunch', 'Pizza', 'Beverages', 'Biryani', 'Snacks', 'Beverages'
    ];
    images TEXT[] := ARRAY[
        'https://images.unsplash.com/photo-1631452180519-c014fe946bc7', 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002', 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc', 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8', 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624', 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398',
        'https://images.unsplash.com/photo-1626132647523-66f5bf380027', 'https://images.unsplash.com/photo-1573140247632-f8fd74997d5c', 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc', 'https://images.unsplash.com/photo-1574653853027-5382a3d23a15', 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624', 'https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea',
        'https://images.unsplash.com/photo-1585937421612-70a008356fbe', 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9', 'https://images.unsplash.com/photo-1601050690597-df0568f70950', 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0', 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398', 'https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea',
        'https://images.unsplash.com/photo-1512621776951-a57141f2eefd', 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38', 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735', 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8', 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624', 'https://images.unsplash.com/photo-1556679343-c7306c1976bc'
    ];
    base_idx INT;
BEGIN
    -- Delete existing menu items first so we have a clean slate!
    DELETE FROM public.menu_items;

    -- Loop through every single existing restaurant
    FOR r_record IN SELECT id FROM public.restaurants LOOP
        
        -- Insert exactly 10 new menu items for this restaurant
        FOR item_idx IN 1..10 LOOP
            -- Cycle through our arrays to get a mix of items
            base_idx := ((item_idx - 1) * 2 + (EXTRACT(EPOCH FROM now())::BIGINT % 10)) % 24 + 1;
            
            INSERT INTO public.menu_items (
                restaurant_id, 
                name, 
                price, 
                description, 
                is_veg, 
                category,
                image
            ) VALUES (
                r_record.id,
                names[base_idx],
                (100 + (item_idx * 20)),
                'Freshly prepared ' || names[base_idx],
                base_idx % 2 != 0, -- Alternate veg/non-veg flag
                categories[base_idx],
                images[base_idx] || '?w=300&h=200&fit=crop'
            );
        END LOOP;
        
    END LOOP;
END $$;
