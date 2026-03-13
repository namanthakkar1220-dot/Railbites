import { useCart } from '@/context/CartContext';
import { useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import { motion } from 'framer-motion';

const CartPage = () => {
  const { items, updateQuantity, removeItem, clearCart, totalPrice } = useCart();
  const navigate = useNavigate();

  const lastOrderStr = sessionStorage.getItem('lastOrder');
  const lastOrder = lastOrderStr ? JSON.parse(lastOrderStr) : null;

  const deliveryCharge = totalPrice > 299 ? 0 : 30;
  const tax = Math.round(totalPrice * 0.05);
  const grandTotal = totalPrice + deliveryCharge + tax;

  if (items.length === 0) {
    if (lastOrder) {
      return (
        <main className="container mx-auto px-4 py-8 max-w-2xl">
          <h2 className="text-2xl font-bold mb-6">Recent Order Details</h2>
          <div className="bg-card rounded-xl border p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold text-lg text-primary">Order {lastOrder.orderId || lastOrder.id}</h3>
              <span className="text-sm text-muted-foreground">{lastOrder.placedAt || 'Just now'}</span>
            </div>
            <div className="space-y-3 mb-4 border-b border-t py-4">
              {lastOrder.items?.filter((i:any) => !i._meta).map((item: any, i: number) => (
                <div key={i} className="flex justify-between text-sm">
                  <span>{item.name} × {item.quantity}</span>
                  <span className="font-medium">₹{item.price * item.quantity}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-between font-bold text-lg mb-6">
              <span>Total Paid</span>
              <span>₹{lastOrder.total || lastOrder.total_amount}</span>
            </div>
            <button
               onClick={() => navigate('/track')}
               className="w-full gradient-primary text-primary-foreground py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity"
            >
              Track Order Live
            </button>
            <button
               onClick={() => navigate('/menu')}
               className="w-full mt-3 border text-foreground py-3 rounded-lg font-semibold hover:bg-muted transition-colors"
            >
               Order Again
            </button>
          </div>
        </main>
      );
    }

    return (
      <main className="container mx-auto px-4 py-20 text-center">
        <ShoppingBag className="h-16 w-16 mx-auto text-muted-foreground/40 mb-4" />
        <h2 className="text-2xl font-bold mb-2">Your Cart is Empty</h2>
        <p className="text-muted-foreground mb-6">Add some delicious items from our menu!</p>
        <button onClick={() => navigate('/menu')} className="gradient-primary text-primary-foreground px-6 py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity">
          Browse Menu
        </button>
      </main>
    );
  }

  return (
    <main className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Your Cart</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Items */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item, i) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-card rounded-xl border p-4 flex gap-4"
            >
              <img src={item.image} alt={item.name} className="w-20 h-20 rounded-lg object-cover" />
              <div className="flex-1">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-sm">{item.name}</h3>
                    <p className="text-xs text-muted-foreground">{item.restaurant}</p>
                  </div>
                  <button onClick={() => removeItem(item.id)} className="text-muted-foreground hover:text-accent transition-colors p-1">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="flex items-center justify-between mt-3">
                  <div className="flex items-center gap-3">
                    <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="w-7 h-7 rounded-md border border-border flex items-center justify-center hover:bg-muted transition-colors">
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="font-semibold text-sm">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="w-7 h-7 rounded-md border border-border flex items-center justify-center hover:bg-muted transition-colors">
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                  <p className="font-bold">₹{item.price * item.quantity}</p>
                </div>
              </div>
            </motion.div>
          ))}
          <button onClick={clearCart} className="text-sm text-accent hover:underline font-medium">
            Clear Cart
          </button>
        </div>

        {/* Summary */}
        <div className="bg-card rounded-xl border p-6 h-fit sticky top-24">
          <h3 className="font-bold mb-4">Order Summary</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Item Total</span>
              <span>₹{totalPrice}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Delivery</span>
              <span className={deliveryCharge === 0 ? 'text-success font-medium' : ''}>{deliveryCharge === 0 ? 'FREE' : `₹${deliveryCharge}`}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">GST (5%)</span>
              <span>₹{tax}</span>
            </div>
            <div className="border-t pt-3 flex justify-between font-bold text-base">
              <span>Grand Total</span>
              <span>₹{grandTotal}</span>
            </div>
          </div>
          {deliveryCharge > 0 && (
            <p className="text-xs text-muted-foreground mt-3">Add ₹{299 - totalPrice} more for free delivery</p>
          )}
          <button
            onClick={() => navigate('/checkout')}
            className="w-full gradient-primary text-primary-foreground py-3 rounded-lg font-semibold mt-6 hover:opacity-90 transition-opacity"
          >
            Proceed to Checkout
          </button>
        </div>
      </div>
    </main>
  );
};

export default CartPage;
