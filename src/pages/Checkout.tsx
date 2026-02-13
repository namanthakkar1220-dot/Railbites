import { useState } from 'react';
import { useCart } from '@/context/CartContext';
import { useNavigate } from 'react-router-dom';
import { CreditCard, Smartphone, Building, Banknote } from 'lucide-react';
import { toast } from 'sonner';

const paymentMethods = [
  { id: 'upi', label: 'UPI', icon: Smartphone },
  { id: 'card', label: 'Credit/Debit Card', icon: CreditCard },
  { id: 'netbanking', label: 'Net Banking', icon: Building },
  { id: 'cod', label: 'Cash on Delivery', icon: Banknote },
];

const Checkout = () => {
  const { items, totalPrice, clearCart } = useCart();
  const navigate = useNavigate();
  const [payment, setPayment] = useState('upi');
  const [form, setForm] = useState({ name: '', phone: '', coach: '', seat: '' });

  const deliveryCharge = totalPrice > 299 ? 0 : 30;
  const tax = Math.round(totalPrice * 0.05);
  const grandTotal = totalPrice + deliveryCharge + tax;

  const handleOrder = () => {
    if (!form.name.trim() || !form.phone.trim() || !form.coach.trim() || !form.seat.trim()) {
      toast.error('Please fill all passenger details');
      return;
    }
    if (form.phone.length !== 10) {
      toast.error('Enter a valid 10-digit phone number');
      return;
    }
    clearCart();
    navigate('/track');
    toast.success('Order placed successfully! 🎉');
  };

  if (items.length === 0) {
    navigate('/menu');
    return null;
  }

  return (
    <main className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Passenger Details */}
          <div className="bg-card rounded-xl border p-6">
            <h3 className="font-bold mb-4">Passenger Details</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-muted-foreground mb-1 block">Full Name</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-lg bg-background border border-border focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                  placeholder="Enter your name"
                  maxLength={100}
                />
              </div>
              <div>
                <label className="text-sm text-muted-foreground mb-1 block">Phone Number</label>
                <input
                  type="text"
                  value={form.phone}
                  onChange={e => setForm({ ...form, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                  className="w-full px-3 py-2.5 rounded-lg bg-background border border-border focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                  placeholder="10-digit mobile"
                />
              </div>
              <div>
                <label className="text-sm text-muted-foreground mb-1 block">Coach Number</label>
                <input
                  type="text"
                  value={form.coach}
                  onChange={e => setForm({ ...form, coach: e.target.value.slice(0, 10) })}
                  className="w-full px-3 py-2.5 rounded-lg bg-background border border-border focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                  placeholder="e.g. S4"
                />
              </div>
              <div>
                <label className="text-sm text-muted-foreground mb-1 block">Seat Number</label>
                <input
                  type="text"
                  value={form.seat}
                  onChange={e => setForm({ ...form, seat: e.target.value.slice(0, 10) })}
                  className="w-full px-3 py-2.5 rounded-lg bg-background border border-border focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                  placeholder="e.g. 42"
                />
              </div>
            </div>
          </div>

          {/* Payment */}
          <div className="bg-card rounded-xl border p-6">
            <h3 className="font-bold mb-4">Payment Method</h3>
            <div className="grid grid-cols-2 gap-3">
              {paymentMethods.map(m => (
                <button
                  key={m.id}
                  onClick={() => setPayment(m.id)}
                  className={`flex items-center gap-3 p-4 rounded-lg border-2 transition-colors text-sm font-medium ${payment === m.id ? 'border-primary bg-primary/5' : 'border-border hover:border-muted-foreground/30'}`}
                >
                  <m.icon className="h-5 w-5" />
                  {m.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Order summary */}
        <div className="bg-card rounded-xl border p-6 h-fit sticky top-24">
          <h3 className="font-bold mb-4">Order Summary</h3>
          <div className="space-y-2 mb-4">
            {items.map(item => (
              <div key={item.id} className="flex justify-between text-sm">
                <span className="text-muted-foreground">{item.name} x{item.quantity}</span>
                <span>₹{item.price * item.quantity}</span>
              </div>
            ))}
          </div>
          <div className="border-t pt-3 space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>₹{totalPrice}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Delivery</span><span>{deliveryCharge === 0 ? 'FREE' : `₹${deliveryCharge}`}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">GST</span><span>₹{tax}</span></div>
            <div className="border-t pt-2 flex justify-between font-bold text-base"><span>Total</span><span>₹{grandTotal}</span></div>
          </div>
          <button onClick={handleOrder} className="w-full gradient-primary text-primary-foreground py-3 rounded-lg font-semibold mt-6 hover:opacity-90 transition-opacity">
            Place Order — ₹{grandTotal}
          </button>
        </div>
      </div>
    </main>
  );
};

export default Checkout;
