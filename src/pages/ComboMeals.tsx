import { useSearchParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, ShoppingCart, Tag } from 'lucide-react';
import { motion } from 'framer-motion';
import { comboMeals, offers } from '@/data/mockData';
import { useCart } from '@/context/CartContext';
import { toast } from 'sonner';

const ComboMeals = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const offerId = searchParams.get('offer');
  const { addItem, items } = useCart();

  const offer = offers.find(o => o.id === offerId);
  const combos = offerId ? comboMeals.filter(c => c.offerId === offerId) : comboMeals;

  const handleAddCombo = (combo: typeof comboMeals[0]) => {
    addItem({
      id: combo.id,
      name: combo.name,
      price: combo.comboPrice,
      image: combo.image,
      restaurant: combo.restaurant,
      isVeg: combo.isVeg,
      comboOfferId: combo.offerId,
    });
    const offer = offers.find(o => o.id === combo.offerId);
    toast.success(`${combo.name} added! Coupon ${offer?.code || ''} auto-applied 🎉`);
  };

  return (
    <main className="container mx-auto px-4 py-8">
      <button onClick={() => navigate('/')} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors">
        <ArrowLeft className="h-4 w-4" /> Back to Home
      </button>

      {offer && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`${offer.color} rounded-xl p-6 text-primary-foreground mb-8`}
        >
          <div className="flex items-center gap-2 mb-1">
            <Tag className="h-5 w-5" />
            <h1 className="text-2xl font-bold">{offer.title}</h1>
          </div>
          <p className="opacity-90">{offer.description}</p>
          <p className="text-sm mt-2 opacity-75">Use code: <span className="font-bold">{offer.code}</span></p>
        </motion.div>
      )}

      {!offer && <h1 className="text-3xl font-bold mb-8">All Combo Meals</h1>}

      <h2 className="text-xl font-bold mb-6">
        {offer ? 'Exclusive Combo Meals' : 'Browse Combos'}
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {combos.map((combo, i) => {
          const savings = combo.originalPrice - combo.comboPrice;
          const isInCart = items.some(item => item.id === combo.id);
          return (
            <motion.div
              key={combo.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="bg-card rounded-xl overflow-hidden border shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="relative h-44 overflow-hidden">
                <img src={combo.image} alt={combo.name} className="w-full h-full object-cover" />
                <span className="absolute top-3 right-3 bg-accent text-accent-foreground text-xs px-2 py-1 rounded-md font-bold">
                  Save ₹{savings}
                </span>
                <span className={`absolute top-3 left-3 w-5 h-5 rounded-sm border-2 flex items-center justify-center text-[9px] font-bold ${combo.isVeg ? 'border-success text-success bg-background/80' : 'border-accent text-accent bg-background/80'}`}>
                  ●
                </span>
              </div>
              <div className="p-4">
                <h3 className="font-bold text-base mb-1">{combo.name}</h3>
                <p className="text-xs text-muted-foreground mb-2">{combo.restaurant}</p>
                <ul className="space-y-1 mb-3">
                  {combo.items.map((item, idx) => (
                    <li key={idx} className="text-xs text-muted-foreground flex items-center gap-1">
                      <span className="w-1 h-1 rounded-full bg-primary inline-block" />
                      {item}
                    </li>
                  ))}
                </ul>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-lg font-bold text-primary">₹{combo.comboPrice}</span>
                  <span className="text-sm text-muted-foreground line-through">₹{combo.originalPrice}</span>
                </div>
                <button
                  onClick={() => handleAddCombo(combo)}
                  disabled={isInCart}
                  className={`w-full py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                    isInCart
                      ? 'bg-muted text-muted-foreground cursor-not-allowed'
                      : 'gradient-primary text-primary-foreground hover:opacity-90'
                  }`}
                >
                  {isInCart ? 'Added to Cart' : 'Add Combo to Cart'}
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {combos.length === 0 && (
        <div className="text-center py-16 text-muted-foreground">
          <p className="text-lg">No combo meals available for this offer</p>
        </div>
      )}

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

export default ComboMeals;
