-- Script to distribute all menu items evenly among all existing restaurants
-- Run this in your Supabase SQL Editor

DO $$
DECLARE
    r_record RECORD;
    m_record RECORD;
    rest_array UUID[];
    total_rest INT;
    idx INT := 0;
BEGIN
    -- 1. Store all current restaurant IDs in an array
    SELECT array_agg(id) INTO rest_array FROM public.restaurants;
    
    -- Check how many restaurants exist
    total_rest := array_length(rest_array, 1);
    
    IF total_rest > 0 THEN
        -- 2. Loop through every single menu item
        FOR m_record IN SELECT id FROM public.menu_items LOOP
            
            -- 3. Assign a restaurant ID using modulo to distribute evenly (approx 3-5 items each)
            UPDATE public.menu_items 
            SET restaurant_id = rest_array[(idx % total_rest) + 1]
            WHERE id = m_record.id;
            
            idx := idx + 1;
        END LOOP;
    END IF;
END $$;
