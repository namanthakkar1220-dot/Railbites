import { useState } from 'react';
import { useCart } from '@/context/CartContext';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Tag } from 'lucide-react';
import { toast } from 'sonner';

const Checkout = () => {
  const { items, totalPrice, appliedOffer } = useCart();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', phone: '', email: '', coach: '', seat: '' });

  // Load PNR details if available
  const pnrData = sessionStorage.getItem('pnrDetails');
  const pnrDetails = pnrData ? JSON.parse(pnrData) : null;

  // Pre-fill coach/seat from PNR
  useState(() => {
    if (pnrDetails?.passengers?.[0] && !form.coach && !form.seat) {
      setForm(f => ({
        ...f,
        name: f.name || pnrDetails.passengers[0].name,
        coach: f.coach || pnrDetails.passengers[0].coach,
        seat: f.seat || pnrDetails.passengers[0].seat,
      }));
    }
  });

  // Apply offer-based discount
  const discount = appliedOffer?.id === 'o1' ? Math.round(totalPrice * 0.2) : 0;
  const discountedSubtotal = totalPrice - discount;
  const deliveryCharge = appliedOffer?.id === 'o2' ? 0 : (discountedSubtotal > 299 ? 0 : 30);
  const tax = Math.round(discountedSubtotal * 0.05);
  const grandTotal = discountedSubtotal + deliveryCharge + tax;

  const handleProceed = () => {
    if (!form.name.trim() || !form.phone.trim() || !form.email.trim() || !form.coach.trim() || !form.seat.trim()) {
      toast.error('Please fill all passenger details');
      return;
    }
    if (form.phone.length !== 10) {
      toast.error('Enter a valid 10-digit phone number');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      toast.error('Enter a valid email address');
      return;
    }
    sessionStorage.setItem('passenger', JSON.stringify(form));
    sessionStorage.setItem('orderPricing', JSON.stringify({ discount, deliveryCharge, tax, grandTotal, subtotal: totalPrice, appliedOffer }));
    navigate('/payment');
  };

  if (items.length === 0) {
    navigate('/menu');
    return null;
  }

  return (
    <main className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-2">Checkout</h1>
      <p className="text-muted-foreground mb-6">Step 1 of 2 — Passenger & Order Details</p>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          {/* PNR Journey Info */}
          {pnrDetails && (
            <div className="bg-card rounded-xl border p-6 mb-6">
              <h3 className="font-bold mb-3">🚂 Journey Details</h3>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><span className="text-muted-foreground">Train:</span> <strong>{pnrDetails.trainName}</strong> ({pnrDetails.trainNumber})</div>
                <div><span className="text-muted-foreground">Date:</span> <strong>{pnrDetails.journeyDate}</strong></div>
                <div><span className="text-muted-foreground">From:</span> <strong>{pnrDetails.from.station}</strong> ({pnrDetails.from.departure})</div>
                <div><span className="text-muted-foreground">To:</span> <strong>{pnrDetails.to.station}</strong> ({pnrDetails.to.arrival})</div>
              </div>
            </div>
          )}

          <div className="bg-card rounded-xl border p-6">
            <h3 className="font-bold mb-4">Passenger Details</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-muted-foreground mb-1 block">Full Name</label>
                <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2.5 rounded-lg bg-background border border-border focus:outline-none focus:ring-2 focus:ring-primary text-sm" placeholder="Enter your name" maxLength={100} />
              </div>
              <div>
                <label className="text-sm text-muted-foreground mb-1 block">Phone Number</label>
                <input type="text" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })} className="w-full px-3 py-2.5 rounded-lg bg-background border border-border focus:outline-none focus:ring-2 focus:ring-primary text-sm" placeholder="10-digit mobile" />
              </div>
              <div>
                <label className="text-sm text-muted-foreground mb-1 block">Email Address</label>
                <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className="w-full px-3 py-2.5 rounded-lg bg-background border border-border focus:outline-none focus:ring-2 focus:ring-primary text-sm" placeholder="your@email.com" />
              </div>
              <div>
                <label className="text-sm text-muted-foreground mb-1 block">Coach</label>
                <input type="text" value={form.coach} onChange={e => setForm({ ...form, coach: e.target.value.slice(0, 10) })} className="w-full px-3 py-2.5 rounded-lg bg-background border border-border focus:outline-none focus:ring-2 focus:ring-primary text-sm" placeholder="e.g. S4" />
              </div>
              <div>
                <label className="text-sm text-muted-foreground mb-1 block">Seat Number</label>
                <input type="text" value={form.seat} onChange={e => setForm({ ...form, seat: e.target.value.slice(0, 10) })} className="w-full px-3 py-2.5 rounded-lg bg-background border border-border focus:outline-none focus:ring-2 focus:ring-primary text-sm" placeholder="e.g. 42" />
              </div>
            </div>
          </div>
        </div>

        {/* Order summary */}
        <div className="bg-card rounded-xl border p-6 h-fit sticky top-24">
          <h3 className="font-bold mb-4">Order Summary</h3>

          {appliedOffer && (
            <div className="flex items-center gap-2 bg-success/10 text-success rounded-lg px-3 py-2 mb-4 text-sm font-medium">
              <Tag className="h-4 w-4" />
              <span>{appliedOffer.title} — <span className="font-mono">{appliedOffer.code}</span> applied!</span>
            </div>
          )}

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
            {discount > 0 && (
              <div className="flex justify-between text-success"><span>Discount ({appliedOffer?.code})</span><span>-₹{discount}</span></div>
            )}
            <div className="flex justify-between"><span className="text-muted-foreground">Delivery</span><span>{deliveryCharge === 0 ? 'FREE' : `₹${deliveryCharge}`}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">GST</span><span>₹{tax}</span></div>
            <div className="border-t pt-2 flex justify-between font-bold text-base"><span>Total</span><span>₹{grandTotal}</span></div>
          </div>
          <button onClick={handleProceed} className="w-full gradient-primary text-primary-foreground py-3 rounded-lg font-semibold mt-6 hover:opacity-90 transition-opacity flex items-center justify-center gap-2">
            Proceed to Payment
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </main>
  );
};

export default Checkout;
