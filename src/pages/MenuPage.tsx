import { useState } from 'react';
import { Plus, Minus, ShoppingCart, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import { menuItems, menuCategories, restaurants } from '@/data/mockData';
import { useCart } from '@/context/CartContext';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';

const MenuPage = () => {
  const [activeCategory, setActiveCategory] = useState('All');
  const { addItem, items, updateQuantity } = useCart();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const restaurantId = searchParams.get('restaurant');

  const restaurant = restaurantId ? restaurants.find(r => r.id === restaurantId) : null;

  const restaurantItems = restaurantId
    ? menuItems.filter(i => i.restaurantId === restaurantId)
    : menuItems;

  const filtered = activeCategory === 'All'
    ? restaurantItems
    : restaurantItems.filter(i => i.category === activeCategory);

  const getItemQty = (id: string) => items.find(i => i.id === id)?.quantity || 0;

  const handleAdd = (item: typeof menuItems[0]) => {
    addItem({ id: item.id, name: item.name, price: item.price, image: item.image, restaurant: item.restaurant, isVeg: item.isVeg });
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

      {/* Categories */}
      <div className="flex gap-2 overflow-x-auto pb-4 mb-6 scrollbar-hide">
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

      {/* Items */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((item, i) => {
          const qty = getItemQty(item.id);
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="bg-card rounded-xl overflow-hidden border shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="relative h-40 overflow-hidden">
                <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                <span className={`absolute top-2 left-2 w-4 h-4 rounded-sm border-2 flex items-center justify-center text-[8px] font-bold ${item.isVeg ? 'border-success text-success' : 'border-accent text-accent'}`}>
                  ●
                </span>
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <h3 className="font-semibold text-sm">{item.name}</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">{item.description}</p>
                    <p className="text-xs text-muted-foreground mt-1">{item.restaurant}</p>
                  </div>
                  <p className="font-bold text-sm whitespace-nowrap">₹{item.price}</p>
                </div>
                <div className="mt-3">
                  {qty === 0 ? (
                    <button
                      onClick={() => handleAdd(item)}
                      className="w-full py-2 rounded-lg border-2 border-primary text-primary text-sm font-semibold hover:bg-primary hover:text-primary-foreground transition-colors"
                    >
                      ADD
                    </button>
                  ) : (
                    <div className="flex items-center justify-center gap-4 py-1">
                      <button onClick={() => updateQuantity(item.id, qty - 1)} className="gradient-primary text-primary-foreground w-8 h-8 rounded-lg flex items-center justify-center">
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="font-bold text-lg w-6 text-center">{qty}</span>
                      <button onClick={() => updateQuantity(item.id, qty + 1)} className="gradient-primary text-primary-foreground w-8 h-8 rounded-lg flex items-center justify-center">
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

      {filtered.length === 0 && (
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
