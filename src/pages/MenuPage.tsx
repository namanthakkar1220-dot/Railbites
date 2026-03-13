import { useState, useEffect } from 'react';
import { Plus, Minus, ShoppingCart, ArrowLeft, Search, Users } from 'lucide-react';
import { motion } from 'framer-motion';
import { supabase } from '@/supabaseClient';
import { useCart } from '@/context/CartContext';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { menuItems as mockMenuItems, restaurants as mockRestaurants, menuCategories } from '@/data/mockData';

const MenuPage = () => {
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [menuItems, setMenuItems] = useState<any[]>([]);
  const [restaurant, setRestaurant] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const { addItem, items, updateQuantity } = useCart();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const restaurantId = searchParams.get('restaurant');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      
      try {
        if (restaurantId) {
          const { data: rData, error: rError } = await supabase.from('restaurants').select('*').eq('id', restaurantId).single();
          if (rData && !rError) {
             setRestaurant(rData);
          } else {
             const mockR = mockRestaurants.find(r => r.id === restaurantId);
             if (mockR) setRestaurant(mockR);
          }
        }

        let query = supabase.from('menu_items').select('*');
        if (restaurantId) query = query.eq('restaurant_id', restaurantId);

        const { data: mData, error: mError } = await query;
        if (mData && mData.length > 0 && !mError) {
          setMenuItems(mData.map(item => ({
            id: item.id,
            restaurantId: item.restaurant_id,
            name: item.name,
            price: item.price,
            description: item.description || '',
            isVeg: item.is_veg,
            image: item.image,
            category: item.category || 'Main Course'
          })));
        } else {
          const fallbackData = restaurantId 
            ? mockMenuItems.filter(m => m.restaurantId === restaurantId)
            : mockMenuItems;
          setMenuItems(fallbackData);
        }
      } catch (err) {
         if (restaurantId) {
           const mockR = mockRestaurants.find(r => r.id === restaurantId);
           if (mockR) setRestaurant(mockR);
         }
         const fallbackData = restaurantId 
            ? mockMenuItems.filter(m => m.restaurantId === restaurantId)
            : mockMenuItems;
         setMenuItems(fallbackData);
      }
      setLoading(false);
    };
    fetchData();
  }, [restaurantId]);

  const filtered = menuItems.filter(i => {
    const matchesSearch = i.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === 'All' || i.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const categoriesToDisplay = activeCategory === 'All' 
    ? Array.from(new Set(filtered.map(i => i.category)))
    : [activeCategory];

  const getItemQty = (id: string) => items.find(i => i.id === id)?.quantity || 0;

  const handleAdd = (item: any) => {
    addItem({ id: item.id, name: item.name, price: item.price, image: item.image, restaurant: restaurant?.name || 'Restaurant', isVeg: item.isVeg });
    toast.success(`${item.name} added to cart`);
  };

  return (
    <main className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          {restaurant && (
            <button onClick={() => navigate('/restaurants')} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-2 transition-colors">
              <ArrowLeft className="h-4 w-4" /> All Restaurants
            </button>
          )}
          <h1 className="text-3xl font-bold mb-1">{restaurant ? restaurant.name : 'All Menus'}</h1>
          <p className="text-muted-foreground text-sm">
            {restaurant ? restaurant.cuisine : 'Browse and add items to your cart'}
          </p>
        </div>
      </div>

      {restaurantId && (
        <div 
          onClick={() => navigate(`/group-order?restaurant=${restaurantId}`)}
          className="mb-6 bg-primary/10 hover:bg-primary/15 transition-colors border border-primary/20 rounded-xl p-4 flex items-center justify-between cursor-pointer group"
        >
          <div className="flex items-center gap-3">
            <div className="bg-primary/20 p-2 rounded-lg text-primary">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-semibold text-primary">Traveling with a group?</h3>
              <p className="text-sm text-muted-foreground mt-0.5">Place a single combined order for up to 20 passengers.</p>
            </div>
          </div>
          <button className="hidden sm:block px-4 py-2 bg-primary text-primary-foreground text-sm font-semibold rounded-lg shadow-sm group-hover:shadow transition-all">
            Start Group Order
          </button>
        </div>
      )}

      {/* Search and Categories */}
      <div className="mb-6 space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search food items..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-card border border-border focus:outline-none focus:ring-2 focus:ring-primary text-sm"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {menuCategories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${activeCategory === cat ? 'gradient-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="text-center py-16 text-muted-foreground">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          Loading menu...
        </div>
      ) : (
        <div className="space-y-8">
          {categoriesToDisplay.map(cat => {
            const itemsInCat = filtered.filter(i => i.category === cat);
            if (itemsInCat.length === 0) return null;

            return (
              <div key={cat} className="space-y-4">
                <h2 className="text-xl font-bold border-b pb-2">{cat}</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {itemsInCat.map((item, i) => {
                    const qty = getItemQty(item.id);
                    return (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.04 }}
                        className="bg-card rounded-xl overflow-hidden border shadow-sm hover:shadow-md transition-shadow flex flex-col"
                      >
                        <div className="relative h-40 overflow-hidden shrink-0">
                          <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                          <span className={`absolute top-2 left-2 w-4 h-4 rounded-sm border-2 flex items-center justify-center text-[8px] font-bold ${item.isVeg ? 'border-success text-success bg-white/80 backdrop-blur-sm' : 'border-accent text-accent bg-white/80 backdrop-blur-sm'}`}>
                            ●
                          </span>
                        </div>
                        <div className="p-4 flex flex-col flex-1">
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <div className="flex-1">
                              <h3 className="font-semibold text-sm leading-tight">{item.name}</h3>
                              <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{item.description}</p>
                              <p className="text-[10px] text-muted-foreground mt-1 uppercase tracking-wider">{item.category} • {restaurant?.name || 'Multiple Restaurants'}</p>
                            </div>
                            <p className="font-bold text-sm whitespace-nowrap">₹{item.price}</p>
                          </div>
                          <div className="mt-auto pt-3">
                            {qty === 0 ? (
                              <button
                                onClick={() => handleAdd(item)}
                                className="w-full py-2 rounded-lg border-2 border-primary text-primary text-sm font-semibold hover:bg-primary hover:text-primary-foreground transition-colors"
                              >
                                ADD
                              </button>
                            ) : (
                              <div className="flex items-center justify-between gap-4 py-1 px-2 border-2 border-primary rounded-lg bg-primary/5">
                                <button onClick={() => updateQuantity(item.id, qty - 1)} className="text-primary p-1 hover:bg-primary/20 rounded-md transition-colors">
                                  <Minus className="h-4 w-4" />
                                </button>
                                <span className="font-bold text-sm text-primary">{qty}</span>
                                <button onClick={() => updateQuantity(item.id, qty + 1)} className="text-primary p-1 hover:bg-primary/20 rounded-md transition-colors">
                                  <Plus className="h-4 w-4" />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {!loading && filtered.length === 0 && (
        <div className="text-center py-16 text-muted-foreground">
          <p className="text-lg">No items in this category</p>
          <p className="text-sm">Try selecting a different category</p>
        </div>
      )}

      {/* Floating cart button */}
      {items.length > 0 && (
        <motion.button
          initial={{ y: 100 }}
          animate={{ y: 0 }}
          onClick={() => navigate('/cart')}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 gradient-primary text-primary-foreground px-8 py-3 rounded-full shadow-lg flex items-center gap-3 font-semibold z-40 hover:opacity-90 transition-opacity"
        >
          <ShoppingCart className="h-5 w-5" />
          View Cart ({items.reduce((s, i) => s + i.quantity, 0)} items)
        </motion.button>
      )}
    </main>
  );
};

export default MenuPage;
