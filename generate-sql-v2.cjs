const fs = require('fs');

const r = [
  { id: '1', name: 'Spice Junction', rating: 4.5, deliveryStation: 'Kanpur Central', deliveryTime: '25 min', cuisine: 'North Indian, Mughlai', isVeg: false, image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400&h=300&fit=crop' },
  { id: '2', name: 'South Express Kitchen', rating: 4.3, deliveryStation: 'Gaya Junction', deliveryTime: '30 min', cuisine: 'South Indian', isVeg: true, image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400&h=300&fit=crop' },
  { id: '3', name: 'Royal Biryani House', rating: 4.7, deliveryStation: 'Allahabad Junction', deliveryTime: '20 min', cuisine: 'Biryani, Kebabs', isVeg: false, image: 'https://foodish-api.com/images/biryani/biryani13.jpg' },
  { id: '4', name: 'Dominos Pizza', rating: 4.2, deliveryStation: 'Mughal Sarai', deliveryTime: '35 min', cuisine: 'Italian, Fast Food', isVeg: false, image: 'https://foodish-api.com/images/pizza/pizza54.jpg' }, // Replaced Green Leaf with Dominos for Italian
  { id: '5', name: 'Chai & Snacks Co.', rating: 4.6, deliveryStation: 'Kanpur Central', deliveryTime: '15 min', cuisine: 'Snacks, Beverages', isVeg: true, image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=300&fit=crop' },
  { id: '6', name: 'Tandoori Nights', rating: 4.4, deliveryStation: 'Asansol Junction', deliveryTime: '28 min', cuisine: 'Tandoori, North Indian', isVeg: false, image: 'https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?w=400&h=300&fit=crop' },
  { id: '7', name: 'Dragon Bowl', rating: 4.1, deliveryStation: 'Allahabad Junction', deliveryTime: '25 min', cuisine: 'Chinese, Thai', isVeg: false, image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400&h=300&fit=crop' },
  { id: '8', name: 'Dosa Factory', rating: 4.5, deliveryStation: 'Dhanbad Junction', deliveryTime: '18 min', cuisine: 'South Indian, Dosa', isVeg: true, image: 'https://foodish-api.com/images/dosa/dosa6.jpg' },
  { id: '9', name: 'Bombay Street Eats', rating: 4.3, deliveryStation: 'Mumbai Central', deliveryTime: '22 min', cuisine: 'Street Food, Chaat', isVeg: true, image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400&h=300&fit=crop' },
  { id: '10', name: 'Haldirams', rating: 4.4, deliveryStation: 'Howrah Junction', deliveryTime: '20 min', cuisine: 'North Indian, Sweets', isVeg: true, image: 'https://images.unsplash.com/photo-1512152272829-e3139592d56f?w=400&h=300&fit=crop' }, // Replaced Kolkata Roll with Haldirams
  { id: '11', name: 'Punjab Da Dhaba', rating: 4.6, deliveryStation: 'New Delhi', deliveryTime: '22 min', cuisine: 'Punjabi, North Indian', isVeg: false, image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400&h=300&fit=crop' },
  { id: '12', name: 'Sagar Ratna', rating: 4.2, deliveryStation: 'New Delhi', deliveryTime: '30 min', cuisine: 'South Indian, Vegetarian', isVeg: true, image: 'https://images.unsplash.com/photo-1630383249896-424e482df921?w=400&h=300&fit=crop' },
  { id: '13', name: 'Hyderabadi Dastarkhwan', rating: 4.8, deliveryStation: 'Sealdah', deliveryTime: '25 min', cuisine: 'Hyderabadi, Biryani', isVeg: false, image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400&h=300&fit=crop' },
  { id: '14', name: 'Gujarati Thali House', rating: 4.3, deliveryStation: 'Vadodara Junction', deliveryTime: '20 min', cuisine: 'Gujarati, Thali', isVeg: true, image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&h=300&fit=crop' },
  { id: '15', name: 'Coastal Catch', rating: 4.5, deliveryStation: 'Surat', deliveryTime: '30 min', cuisine: 'Seafood, Goan', isVeg: false, image: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=400&h=300&fit=crop' }
];

let m = [];

// 1. Spice Junction (North Indian, Mughlai)
m.push(...[
  { name: 'Paneer Butter Masala', price: 220, category: 'Lunch', isVeg: true, description: 'Rich and creamy paneer in tomato-butter gravy', image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400&h=300&fit=crop', restaurantId: '1' },
  { name: 'Dal Makhani', price: 180, category: 'Dinner', isVeg: true, description: 'Slow cooked black lentils with butter and cream', image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400&h=300&fit=crop', restaurantId: '1' },
  { name: 'Butter Naan', price: 40, category: 'Lunch', isVeg: true, description: 'Soft tandoori bread glazed with butter', image: 'https://images.unsplash.com/photo-1567337710282-00832b415979?w=400&h=300&fit=crop', restaurantId: '1' },
  { name: 'Chole Bhature', price: 150, category: 'Breakfast', isVeg: true, description: 'Spicy chickpea curry with deep-fried bread', image: 'https://foodish-api.com/images/burger/burger40.jpg', restaurantId: '1' },
  { name: 'Mughlai Chicken', price: 300, category: 'Dinner', isVeg: false, description: 'Creamy chicken in rich cashew-based gravy', image: 'https://foodish-api.com/images/butter-chicken/butter-chicken9.jpg', restaurantId: '1' },
  { name: 'Mutton Rogan Josh', price: 350, category: 'Dinner', isVeg: false, description: 'Tender mutton in aromatic Kashmiri spices', image: 'https://foodish-api.com/images/butter-chicken/butter-chicken5.jpg', restaurantId: '1' },
  { name: 'Veg Thali', price: 220, category: 'Lunch', isVeg: true, description: 'Assorted complete meal with subzi, dal, rice, roti', image: 'https://images.unsplash.com/photo-1626132647523-66f5bf380027?w=400&h=300&fit=crop', restaurantId: '1' },
  { name: 'Rajma Chawal', price: 160, category: 'Lunch', isVeg: true, description: 'Kidney bean curry with steamed rice', image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=400&h=300&fit=crop', restaurantId: '1' },
  { name: 'Jeera Rice', price: 120, category: 'Dinner', isVeg: true, description: 'Basmati rice tempered with cumin seeds', image: 'https://foodish-api.com/images/rice/rice8.jpg', restaurantId: '1' },
  { name: 'Gulab Jamun', price: 60, category: 'Sweets', isVeg: true, description: 'Deep fried milk solids soaked in sugar syrup', image: 'https://foodish-api.com/images/dessert/dessert21.jpg', restaurantId: '1' }
]);

// 2. South Express Kitchen (South Indian)
m.push(...[
  { name: 'Masala Dosa', price: 90, category: 'Breakfast', isVeg: true, description: 'Crispy rice crepe with spiced potato filling', image: 'https://foodish-api.com/images/dosa/dosa52.jpg', restaurantId: '2' },
  { name: 'Plain Dosa', price: 60, category: 'Breakfast', isVeg: true, description: 'Thin and crispy rice crepe', image: 'https://foodish-api.com/images/dosa/dosa47.jpg', restaurantId: '2' },
  { name: 'Idli Sambar', price: 70, category: 'Breakfast', isVeg: true, description: 'Steamed rice cakes with lentil soup', image: 'https://foodish-api.com/images/idli/idli2.jpg', restaurantId: '2' },
  { name: 'Vada Sambar', price: 75, category: 'Snacks', isVeg: true, description: 'Crispy lentil donut with sambar', image: 'https://foodish-api.com/images/burger/burger20.jpg', restaurantId: '2' },
  { name: 'Upma', price: 65, category: 'Breakfast', isVeg: true, description: 'Savory semolina porridge', image: 'https://foodish-api.com/images/rice/rice4.jpg', restaurantId: '2' },
  { name: 'Pongal', price: 80, category: 'Breakfast', isVeg: true, description: 'Rice and lentil dish with ghee & cashews', image: 'https://foodish-api.com/images/rice/rice30.jpg', restaurantId: '2' },
  { name: 'South Indian Thali', price: 180, category: 'Lunch', isVeg: true, description: 'Complete meal with rice, sambar, rasam, kootu', image: 'https://images.unsplash.com/photo-1574653853027-5382a3d23a15?w=400&h=300&fit=crop', restaurantId: '2' },
  { name: 'Filter Coffee', price: 40, category: 'Beverages', isVeg: true, description: 'Traditional South Indian filter coffee', image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400&h=300&fit=crop', restaurantId: '2' },
  { name: 'Curd Rice', price: 90, category: 'Dinner', isVeg: true, description: 'Cooling yogurt rice with pomegranate', image: 'https://foodish-api.com/images/rice/rice23.jpg', restaurantId: '2' },
]);

// 3. Royal Biryani House (Biryani, Kebabs)
m.push(...[
  { name: 'Chicken Biryani', price: 280, category: 'Biryani', isVeg: false, description: 'Fragrant basmati rice with tender chicken pieces', image: 'https://foodish-api.com/images/biryani/biryani30.jpg', restaurantId: '3' },
  { name: 'Mutton Biryani', price: 350, category: 'Biryani', isVeg: false, description: 'Slow-cooked mutton with aromatic long-grain rice', image: 'https://foodish-api.com/images/biryani/biryani30.jpg', restaurantId: '3' },
  { name: 'Veg Biryani', price: 200, category: 'Biryani', isVeg: true, description: 'Fragrant basmati rice with mixed vegetables', image: 'https://foodish-api.com/images/biryani/biryani50.jpg', restaurantId: '3' },
  { name: 'Seekh Kebab', price: 180, category: 'Snacks', isVeg: false, description: 'Minced mutton skewers grilled to perfection', image: 'https://foodish-api.com/images/butter-chicken/butter-chicken11.jpg', restaurantId: '3' },
  { name: 'Chicken Tikka', price: 220, category: 'Snacks', isVeg: false, description: 'Boneless chicken chunks marinated in spices', image: 'https://foodish-api.com/images/butter-chicken/butter-chicken3.jpg', restaurantId: '3' },
  { name: 'Hyderabadi Dum Biryani', price: 300, category: 'Biryani', isVeg: false, description: 'Layers of basmati and meat cooked on dum', image: 'https://foodish-api.com/images/biryani/biryani54.jpg', restaurantId: '3' },
  { name: 'Burani Raita', price: 60, category: 'Lunch', isVeg: true, description: 'Garlic flavored chilled yogurt', image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&h=300&fit=crop', restaurantId: '3' },
  { name: 'Phirni', price: 80, category: 'Sweets', isVeg: true, description: 'Creamy rice pudding with saffron', image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400&h=300&fit=crop', restaurantId: '3' },
]);

// 4. Dominos Pizza (Italian, Fast Food)
m.push(...[
  { name: 'Margherita Pizza', price: 199, category: 'Pizza', isVeg: true, description: 'Classic cheese and tomato pizza', image: 'https://foodish-api.com/images/pizza/pizza70.jpg', restaurantId: '4' },
  { name: 'Veggie Paradise Pizza', price: 249, category: 'Pizza', isVeg: true, description: 'Loaded with capsicum, onion, tomato, and corn', image: 'https://foodish-api.com/images/pizza/pizza78.jpg', restaurantId: '4' },
  { name: 'Cheese Burst Pizza', price: 349, category: 'Pizza', isVeg: true, description: 'Extra cheese crust with loaded toppings', image: 'https://foodish-api.com/images/pizza/pizza59.jpg', restaurantId: '4' },
  { name: 'Pepperoni Pizza', price: 399, category: 'Pizza', isVeg: false, description: 'Pork pepperoni slices and mozzarella', image: 'https://foodish-api.com/images/pizza/pizza71.jpg', restaurantId: '4' },
  { name: 'Garlic Breadsticks', price: 109, category: 'Snacks', isVeg: true, description: 'Freshly baked garlic butter bread', image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400&h=300&fit=crop', restaurantId: '4' },
  { name: 'Stuffed Garlic Bread', price: 149, category: 'Snacks', isVeg: true, description: 'Garlic bread stuffed with cheese and jalapenos', image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=300&fit=crop', restaurantId: '4' },
  { name: 'Pasta Alfredo', price: 179, category: 'Lunch', isVeg: true, description: 'Creamy white sauce penne pasta', image: 'https://foodish-api.com/images/pasta/pasta3.jpg', restaurantId: '4' },
  { name: 'Pasta Arrabbiata', price: 169, category: 'Dinner', isVeg: true, description: 'Spicy red tomato sauce pasta', image: 'https://foodish-api.com/images/pasta/pasta6.jpg', restaurantId: '4' },
  { name: 'Chocolate Lava Cake', price: 99, category: 'Desserts', isVeg: true, description: 'Gooey chocolate center cake', image: 'https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?w=400&h=300&fit=crop', restaurantId: '4' },
]);

// 5. Chai & Snacks Co. (Snacks, Beverages)
m.push(...[
  { name: 'Masala Chai', price: 30, category: 'Beverages', isVeg: true, description: 'Authentic Indian spiced tea', image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400&h=300&fit=crop', restaurantId: '5' },
  { name: 'Samosa (2 pcs)', price: 40, category: 'Snacks', isVeg: true, description: 'Crispy fried pastry with spiced potato filling', image: 'https://foodish-api.com/images/samosa/samosa16.jpg', restaurantId: '5' },
  { name: 'Bread Pakora', price: 50, category: 'Snacks', isVeg: true, description: 'Batter-fried bread stuffed with potato', image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400&h=300&fit=crop', restaurantId: '5' },
  { name: 'Aloo Tikki Chaat', price: 80, category: 'Snacks', isVeg: true, description: 'Potato patties topped with yogurt and chutneys', image: 'https://images.unsplash.com/photo-1512152272829-e3139592d56f?w=400&h=300&fit=crop', restaurantId: '5' },
  { name: 'Pani Puri (12 pcs)', price: 60, category: 'Snacks', isVeg: true, description: 'Crispy spherical shells with spicy water', image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400&h=300&fit=crop', restaurantId: '5' },
  { name: 'Cold Coffee', price: 80, category: 'Beverages', isVeg: true, description: 'Chilled blended coffee with ice cream', image: 'https://images.unsplash.com/photo-1630383249896-424e482df921?w=400&h=300&fit=crop', restaurantId: '5' },
  { name: 'Lemon Iced Tea', price: 70, category: 'Beverages', isVeg: true, description: 'Refreshing sweet lime iced tea', image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400&h=300&fit=crop', restaurantId: '5' },
  { name: 'Bun Maska', price: 45, category: 'Breakfast', isVeg: true, description: 'Soft bun slathered with butter', image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&h=300&fit=crop', restaurantId: '5' },
]);

// 6. Tandoori Nights (Tandoori, North Indian)
m.push(...[
  { name: 'Tandoori Chicken', price: 350, category: 'Dinner', isVeg: false, description: 'Char-grilled chicken marinated in yogurt & spices', image: 'https://foodish-api.com/images/butter-chicken/butter-chicken4.jpg', restaurantId: '6' },
  { name: 'Butter Chicken', price: 320, category: 'Lunch', isVeg: false, description: 'Chicken in creamy tomato gravy', image: 'https://foodish-api.com/images/butter-chicken/butter-chicken5.jpg', restaurantId: '6' },
  { name: 'Paneer Tikka', price: 200, category: 'Snacks', isVeg: true, description: 'Grilled cottage cheese with spices', image: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=400&h=300&fit=crop', restaurantId: '6' },
  { name: 'Garlic Naan', price: 60, category: 'Dinner', isVeg: true, description: 'Tandoori bread with crushed garlic', image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400&h=300&fit=crop', restaurantId: '6' },
  { name: 'Chicken Afghani', price: 360, category: 'Dinner', isVeg: false, description: 'Creamy and mild roasted chicken', image: 'https://foodish-api.com/images/butter-chicken/butter-chicken15.jpg', restaurantId: '6' },
  { name: 'Malai Kofta', price: 240, category: 'Lunch', isVeg: true, description: 'Cottage cheese dumplings in rich gravy', image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400&h=300&fit=crop', restaurantId: '6' },
  { name: 'Tandoori Roti', price: 20, category: 'Dinner', isVeg: true, description: 'Whole wheat bread baked in tandoor', image: 'https://images.unsplash.com/photo-1567337710282-00832b415979?w=400&h=300&fit=crop', restaurantId: '6' },
  { name: 'Pineapple Raita', price: 80, category: 'Lunch', isVeg: true, description: 'Sweet yogurt with pineapple chunks', image: 'https://images.unsplash.com/photo-1626132647523-66f5bf380027?w=400&h=300&fit=crop', restaurantId: '6' },
  { name: 'Kheer', price: 90, category: 'Sweets', isVeg: true, description: 'Traditional rice pudding', image: 'https://foodish-api.com/images/dessert/dessert17.jpg', restaurantId: '6' },
]);

// 7. Dragon Bowl (Chinese, Thai)
m.push(...[
  { name: 'Veg Fried Rice', price: 150, category: 'Lunch', isVeg: true, description: 'Stir-fried rice with vegetables & soy sauce', image: 'https://foodish-api.com/images/rice/rice14.jpg', restaurantId: '7' },
  { name: 'Chicken Hakka Noodles', price: 180, category: 'Lunch', isVeg: false, description: 'Wok tossed noodles with chicken and veggies', image: 'https://foodish-api.com/images/pasta/pasta30.jpg', restaurantId: '7' },
  { name: 'Gobi Manchurian', price: 160, category: 'Snacks', isVeg: true, description: 'Crispy cauliflower tossed in soy sauce', image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=400&h=300&fit=crop', restaurantId: '7' },
  { name: 'Chicken Manchurian', price: 220, category: 'Dinner', isVeg: false, description: 'Indo-Chinese style chicken in tangy sauce', image: 'https://foodish-api.com/images/butter-chicken/butter-chicken18.jpg', restaurantId: '7' },
  { name: 'Veg Spring Roll', price: 90, category: 'Snacks', isVeg: true, description: 'Crispy rolls stuffed with vegetables', image: 'https://foodish-api.com/images/samosa/samosa19.jpg', restaurantId: '7' },
  { name: 'Schezwan Noodles', price: 170, category: 'Dinner', isVeg: true, description: 'Spicy noodles tossed in schezwan sauce', image: 'https://foodish-api.com/images/pasta/pasta9.jpg', restaurantId: '7' },
  { name: 'Hot & Sour Soup', price: 110, category: 'Snacks', isVeg: true, description: 'Spicy and tangy thick veg soup', image: 'https://images.unsplash.com/photo-1574653853027-5382a3d23a15?w=400&h=300&fit=crop', restaurantId: '7' },
  { name: 'Chilli Chicken', price: 250, category: 'Dinner', isVeg: false, description: 'Spicy diced chicken tossed with capsicum', image: 'https://foodish-api.com/images/butter-chicken/butter-chicken6.jpg', restaurantId: '7' },
  { name: 'Sweet Corn Soup', price: 100, category: 'Snacks', isVeg: true, description: 'Creamy corn soup', image: 'https://foodish-api.com/images/dessert/dessert25.jpg', restaurantId: '7' },
]);

// 8. Dosa Factory (South Indian, Dosa)
m.push(...[
  { name: 'Plain Dosa', price: 60, category: 'Breakfast', isVeg: true, description: 'Thin crispy rice crepe', image: 'https://foodish-api.com/images/dosa/dosa58.jpg', restaurantId: '8' },
  { name: 'Masala Dosa', price: 90, category: 'Breakfast', isVeg: true, description: 'Dosa with spiced potato filling', image: 'https://foodish-api.com/images/dosa/dosa72.jpg', restaurantId: '8' },
  { name: 'Mysore Masala Dosa', price: 110, category: 'Breakfast', isVeg: true, description: 'Spicy chutney dosa with potato filling', image: 'https://foodish-api.com/images/dosa/dosa9.jpg', restaurantId: '8' },
  { name: 'Rava Dosa', price: 90, category: 'Dinner', isVeg: true, description: 'Semolina-based crispy crepe', image: 'https://foodish-api.com/images/dosa/dosa50.jpg', restaurantId: '8' },
  { name: 'Onion Rava Dosa', price: 100, category: 'Dinner', isVeg: true, description: 'Crispy rava dosa packed with onions', image: 'https://foodish-api.com/images/dosa/dosa26.jpg', restaurantId: '8' },
  { name: 'Medu Vada (2 pcs)', price: 60, category: 'Snacks', isVeg: true, description: 'Crispy urad dal fritters with chutney', image: 'https://foodish-api.com/images/burger/burger29.jpg', restaurantId: '8' },
  { name: 'Cheese Dosa', price: 130, category: 'Lunch', isVeg: true, description: 'Dosa loaded with melted cheese', image: 'https://foodish-api.com/images/dosa/dosa48.jpg', restaurantId: '8' },
  { name: 'Tomato Uttapam', price: 90, category: 'Breakfast', isVeg: true, description: 'Thick pancake topped with tomatoes', image: 'https://foodish-api.com/images/dosa/dosa12.jpg', restaurantId: '8' },
]);

// 9. Bombay Street Eats (Street Food, Chaat)
m.push(...[
  { name: 'Pav Bhaji', price: 100, category: 'Snacks', isVeg: true, description: 'Spiced mashed veggies with buttery bread', image: 'https://foodish-api.com/images/burger/burger75.jpg', restaurantId: '9' },
  { name: 'Vada Pav', price: 40, category: 'Snacks', isVeg: true, description: 'Mumbai favorite potato fritter burger', image: 'https://foodish-api.com/images/burger/burger50.jpg', restaurantId: '9' },
  { name: 'Bhel Puri', price: 50, category: 'Snacks', isVeg: true, description: 'Puffed rice mix with tangy chutneys', image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400&h=300&fit=crop', restaurantId: '9' },
  { name: 'Pani Puri', price: 45, category: 'Snacks', isVeg: true, description: 'Sweet and spicy water balls', image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&h=300&fit=crop', restaurantId: '9' },
  { name: 'Sev Puri', price: 60, category: 'Snacks', isVeg: true, description: 'Flat puris loaded with potato and sev', image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400&h=300&fit=crop', restaurantId: '9' },
  { name: 'Misal Pav', price: 110, category: 'Breakfast', isVeg: true, description: 'Spicy sprout curry with bread', image: 'https://foodish-api.com/images/burger/burger67.jpg', restaurantId: '9' },
  { name: 'Cutting Chai', price: 20, category: 'Beverages', isVeg: true, description: 'Mumbai-style half cup tea', image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400&h=300&fit=crop', restaurantId: '9' },
  { name: 'Kanda Poha', price: 60, category: 'Breakfast', isVeg: true, description: 'Flattened rice tempered with onions', image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=300&fit=crop', restaurantId: '9' },
]);

// 10. Haldirams (North Indian, Sweets)
m.push(...[
  { name: 'Gulab Jamun', price: 60, category: 'Sweets', isVeg: true, description: 'Classic milk solid sweet', image: 'https://foodish-api.com/images/dessert/dessert15.jpg', restaurantId: '10' },
  { name: 'Rasgulla', price: 70, category: 'Sweets', isVeg: true, description: 'Spongy cottage cheese balls', image: 'https://foodish-api.com/images/dessert/dessert28.jpg', restaurantId: '10' },
  { name: 'Jalebi', price: 80, category: 'Sweets', isVeg: true, description: 'Crispy spirals in sugar syrup', image: 'https://foodish-api.com/images/dessert/dessert6.jpg', restaurantId: '10' },
  { name: 'Kaju Katli', price: 250, category: 'Sweets', isVeg: true, description: 'Premium cashew fudge box', image: 'https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?w=400&h=300&fit=crop', restaurantId: '10' },
  { name: 'Chole Bhature', price: 160, category: 'Lunch', isVeg: true, description: 'Signature Haldiram chole with 2 bhature', image: 'https://foodish-api.com/images/burger/burger24.jpg', restaurantId: '10' },
  { name: 'Raj Kachori', price: 120, category: 'Snacks', isVeg: true, description: 'King of all kachoris loaded with yogurt', image: 'https://foodish-api.com/images/samosa/samosa4.jpg', restaurantId: '10' },
  { name: 'Special Deluxe Thali', price: 300, category: 'Lunch', isVeg: true, description: 'Shahi paneer, dal makhani, pulao, paratha, sweet', image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400&h=300&fit=crop', restaurantId: '10' },
  { name: 'Lassi', price: 80, category: 'Beverages', isVeg: true, description: 'Thick sweet yogurt drink', image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400&h=300&fit=crop', restaurantId: '10' },
]);

// 11. Punjab Da Dhaba (Punjabi, North Indian)
m.push(...[
  { name: 'Sarson Da Saag & Makki Roti', price: 180, category: 'Dinner', isVeg: true, description: 'Mustard greens with cornmeal flatbread', image: 'https://images.unsplash.com/photo-1512152272829-e3139592d56f?w=400&h=300&fit=crop', restaurantId: '11' },
  { name: 'Butter Chicken', price: 280, category: 'Dinner', isVeg: false, description: 'Tender chicken in creamy tomato gravy', image: 'https://foodish-api.com/images/butter-chicken/butter-chicken17.jpg', restaurantId: '11' },
  { name: 'Dal Makhani', price: 160, category: 'Lunch', isVeg: true, description: 'Black lentils slow-cooked with cream', image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400&h=300&fit=crop', restaurantId: '11' },
  { name: 'Amritsari Kulcha', price: 90, category: 'Lunch', isVeg: true, description: 'Crispy stuffed flatbread', image: 'https://images.unsplash.com/photo-1630383249896-424e482df921?w=400&h=300&fit=crop', restaurantId: '11' },
  { name: 'Chicken Patiala', price: 310, category: 'Dinner', isVeg: false, description: 'Spicy chicken curry wrapped in omelette', image: 'https://foodish-api.com/images/butter-chicken/butter-chicken15.jpg', restaurantId: '11' },
  { name: 'Lassi (Large)', price: 70, category: 'Beverages', isVeg: true, description: 'Thick Punjabi-style sweet yogurt drink', image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400&h=300&fit=crop', restaurantId: '11' },
  { name: 'Paneer Lababdar', price: 240, category: 'Lunch', isVeg: true, description: 'Paneer in rich tomato and onion gravy', image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&h=300&fit=crop', restaurantId: '11' },
  { name: 'Tandoori Roti', price: 25, category: 'Dinner', isVeg: true, description: 'Whole wheat bread baked in clay oven', image: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=400&h=300&fit=crop', restaurantId: '11' },
]);

// 12. Sagar Ratna (South Indian, Vegetarian)
m.push(...[
  { name: 'Uttapam', price: 100, category: 'Breakfast', isVeg: true, description: 'Thick rice pancake topped with veggies', image: 'https://foodish-api.com/images/dosa/dosa20.jpg', restaurantId: '12' },
  { name: 'Masala Dosa', price: 110, category: 'Lunch', isVeg: true, description: 'Classic potato filled savory crepe', image: 'https://foodish-api.com/images/dosa/dosa51.jpg', restaurantId: '12' },
  { name: 'Pongal', price: 80, category: 'Breakfast', isVeg: true, description: 'Rice and lentil dish with ghee & cashews', image: 'https://foodish-api.com/images/rice/rice24.jpg', restaurantId: '12' },
  { name: 'Mini Tiffin Combo', price: 150, category: 'Combos', isVeg: true, description: 'Mini idli, vada, dosa with sambar & chutney', image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400&h=300&fit=crop', restaurantId: '12' },
  { name: 'Rasam Vada', price: 90, category: 'Snacks', isVeg: true, description: 'Crispy vadas soaked in spicy rasam', image: 'https://foodish-api.com/images/burger/burger51.jpg', restaurantId: '12' },
  { name: 'Filter Coffee', price: 50, category: 'Beverages', isVeg: true, description: 'Authentic frothy South Indian coffee', image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400&h=300&fit=crop', restaurantId: '12' },
  { name: 'Upma', price: 70, category: 'Breakfast', isVeg: true, description: 'Semolina dish loaded with nuts and veggies', image: 'https://foodish-api.com/images/rice/rice30.jpg', restaurantId: '12' },
  { name: 'Paper Dosa', price: 120, category: 'Dinner', isVeg: true, description: 'Extra thin and crispy dosa', image: 'https://foodish-api.com/images/dosa/dosa34.jpg', restaurantId: '12' },
]);

// 13. Hyderabadi Dastarkhwan (Hyderabadi, Biryani)
m.push(...[
  { name: 'Hyderabadi Dum Biryani', price: 320, category: 'Biryani', isVeg: false, description: 'Slow-cooked layered biryani with tender meat', image: 'https://foodish-api.com/images/biryani/biryani10.jpg', restaurantId: '13' },
  { name: 'Chicken 65', price: 210, category: 'Snacks', isVeg: false, description: 'Spicy, deep-fried chicken starter', image: 'https://foodish-api.com/images/butter-chicken/butter-chicken6.jpg', restaurantId: '13' },
  { name: 'Haleem', price: 250, category: 'Dinner', isVeg: false, description: 'Slow-cooked meat and wheat pottage', image: 'https://images.unsplash.com/photo-1567337710282-00832b415979?w=400&h=300&fit=crop', restaurantId: '13' },
  { name: 'Double Ka Meetha', price: 100, category: 'Desserts', isVeg: true, description: 'Hyderabadi bread pudding with saffron', image: 'https://images.unsplash.com/photo-1626132647523-66f5bf380027?w=400&h=300&fit=crop', restaurantId: '13' },
  { name: 'Mirchi Ka Salan', price: 150, category: 'Lunch', isVeg: true, description: 'Green chillies in peanut-sesame gravy', image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=400&h=300&fit=crop', restaurantId: '13' },
  { name: 'Mutton Kheema', price: 340, category: 'Dinner', isVeg: false, description: 'Minced mutton curry with peas', image: 'https://foodish-api.com/images/butter-chicken/butter-chicken11.jpg', restaurantId: '13' },
  { name: 'Veg Biryani', price: 220, category: 'Biryani', isVeg: true, description: 'Aromatic layered rice with rich veggies', image: 'https://foodish-api.com/images/biryani/biryani14.jpg', restaurantId: '13' },
  { name: 'Mutton Shikampur', price: 280, category: 'Snacks', isVeg: false, description: 'Melt-in-mouth mutton patties', image: 'https://foodish-api.com/images/butter-chicken/butter-chicken15.jpg', restaurantId: '13' },
]);

// 14. Gujarati Thali House (Gujarati, Thali)
m.push(...[
  { name: 'Maharaja Gujarati Thali', price: 350, category: 'Lunch', isVeg: true, description: 'Farsan, 3 sabzi, dal, kadhi, rotli, puri, sweets', image: 'https://images.unsplash.com/photo-1574653853027-5382a3d23a15?w=400&h=300&fit=crop', restaurantId: '14' },
  { name: 'Regular Thali', price: 250, category: 'Dinner', isVeg: true, description: 'Full thali with dal, kadhi, rotli, rice', image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400&h=300&fit=crop', restaurantId: '14' },
  { name: 'Dhokla', price: 60, category: 'Snacks', isVeg: true, description: 'Steamed chickpea flour cake with tempering', image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&h=300&fit=crop', restaurantId: '14' },
  { name: 'Khandvi', price: 70, category: 'Snacks', isVeg: true, description: 'Thin gram flour rolls with coconut garnish', image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400&h=300&fit=crop', restaurantId: '14' },
  { name: 'Shrikhand', price: 80, category: 'Sweets', isVeg: true, description: 'Sweet strained yogurt with saffron & cardamom', image: 'https://foodish-api.com/images/dessert/dessert15.jpg', restaurantId: '14' },
  { name: 'Undhiyu', price: 180, category: 'Lunch', isVeg: true, description: 'Mixed vegetable dish from Surat', image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400&h=300&fit=crop', restaurantId: '14' },
  { name: 'Thepla', price: 50, category: 'Breakfast', isVeg: true, description: 'Spiced fenugreek flatbread (3 pieces)', image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=300&fit=crop', restaurantId: '14' },
  { name: 'Chaas', price: 40, category: 'Beverages', isVeg: true, description: 'Spiced buttermilk cooler', image: 'https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?w=400&h=300&fit=crop', restaurantId: '14' },
]);

// 15. Coastal Catch (Seafood, Goan)
m.push(...[
  { name: 'Fish Curry Rice', price: 250, category: 'Lunch', isVeg: false, description: 'Authentic Goan fish curry with steamed rice', image: 'https://foodish-api.com/images/rice/rice5.jpg', restaurantId: '15' },
  { name: 'Prawn Fry', price: 300, category: 'Snacks', isVeg: false, description: 'Crispy masala-fried prawns', image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400&h=300&fit=crop', restaurantId: '15' },
  { name: 'Crab Xec Xec', price: 400, category: 'Dinner', isVeg: false, description: 'Goan crab curry with roasted coconut spices', image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400&h=300&fit=crop', restaurantId: '15' },
  { name: 'Goan Veg Xacuti', price: 180, category: 'Dinner', isVeg: true, description: 'Mixed veggies in roasted coconut-spice gravy', image: 'https://images.unsplash.com/photo-1512152272829-e3139592d56f?w=400&h=300&fit=crop', restaurantId: '15' },
  { name: 'Bebinca', price: 120, category: 'Desserts', isVeg: true, description: 'Traditional Goan layered coconut pudding', image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400&h=300&fit=crop', restaurantId: '15' },
  { name: 'Surmai Fry', price: 350, category: 'Snacks', isVeg: false, description: 'Kingfish shallow fried with semolina', image: 'https://images.unsplash.com/photo-1630383249896-424e482df921?w=400&h=300&fit=crop', restaurantId: '15' },
  { name: 'Chicken Cafreal', price: 290, category: 'Lunch', isVeg: false, description: 'Chicken robustly spiced in green gravy', image: 'https://foodish-api.com/images/butter-chicken/butter-chicken3.jpg', restaurantId: '15' },
  { name: 'Sol Kadhi', price: 60, category: 'Beverages', isVeg: true, description: 'Kokum infused coconut milk digestive drink', image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400&h=300&fit=crop', restaurantId: '15' },
]);

// Database tables creation string
let sql = `-- Drop tables if they exist to keep it clean for seeding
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
`;

const resUUIDs = r.map((rest, i) => {
  const hex = (i + 1).toString().padStart(12, '0');
  return `a0000000-0000-0000-0000-${hex}`;
});

const escape = (str) => str.replace(/'/g, "''");

r.forEach((rest, i) => {
  const uuid = resUUIDs[i];
  sql += `('${uuid}', '${escape(rest.name)}', ${rest.rating}, '${escape(rest.deliveryStation)}', '${rest.deliveryTime}', '${escape(rest.cuisine)}', ${rest.isVeg}, '${rest.image}')`;
  if (i < r.length - 1) sql += ',\n';
  else sql += '\nON CONFLICT DO NOTHING;\n\n';
});

sql += 'INSERT INTO public.menu_items (id, restaurant_id, name, price, description, is_veg, image, category) VALUES\n';

m.forEach((item, i) => {
  const rIndex = parseInt(item.restaurantId) - 1;
  const rUuid = resUUIDs[rIndex];
  const itemHex = (i + 1).toString().padStart(12, '0');
  const mUuid = `b0000000-0000-0000-0000-${itemHex}`;
  
  sql += `('${mUuid}', '${rUuid}', '${escape(item.name)}', ${item.price}, '${escape(item.description)}', ${item.isVeg}, '${item.image}?w=300&h=200&fit=crop', '${escape(item.category)}')`;
  
  if (i < m.length - 1) sql += ',\n';
  else sql += '\nON CONFLICT DO NOTHING;\n';
});

fs.writeFileSync('supabase/setup.sql', sql);
console.log('Generated robust setup.sql successfully with 15 and 125 items');
