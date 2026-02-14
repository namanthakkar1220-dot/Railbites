import { useState } from 'react';
import { useCart } from '@/context/CartContext';
import { useNavigate } from 'react-router-dom';
import { CreditCard, Smartphone, Building, Banknote, Wallet, ShieldCheck, Lock } from 'lucide-react';
import { toast } from 'sonner';

const paymentMethods = [
  { id: 'upi', label: 'UPI', icon: Smartphone },
  { id: 'card', label: 'Credit/Debit Card', icon: CreditCard },
  { id: 'netbanking', label: 'Net Banking', icon: Building },
  { id: 'wallet', label: 'Wallet', icon: Wallet },
  { id: 'cod', label: 'Cash on Delivery', icon: Banknote },
];

const banks = [
  'State Bank of India', 'HDFC Bank', 'ICICI Bank', 'Axis Bank',
  'Kotak Mahindra Bank', 'Bank of Baroda', 'Punjab National Bank', 'Yes Bank',
];

const wallets = ['Paytm', 'PhonePe', 'Amazon Pay', 'MobiKwik', 'Freecharge'];

const Checkout = () => {
  const { items, totalPrice, clearCart } = useCart();
  const navigate = useNavigate();
  const [payment, setPayment] = useState('upi');
  const [form, setForm] = useState({ name: '', phone: '', coach: '', seat: '' });
  const [upiId, setUpiId] = useState('');
  const [card, setCard] = useState({ number: '', expiry: '', cvv: '', holder: '' });
  const [selectedBank, setSelectedBank] = useState('');
  const [selectedWallet, setSelectedWallet] = useState('');
  const [processing, setProcessing] = useState(false);

  const deliveryCharge = totalPrice > 299 ? 0 : 30;
  const tax = Math.round(totalPrice * 0.05);
  const grandTotal = totalPrice + deliveryCharge + tax;

  const validatePayment = (): boolean => {
    if (payment === 'upi') {
      if (!upiId.trim() || !upiId.includes('@')) {
        toast.error('Enter a valid UPI ID (e.g. name@upi)');
        return false;
      }
    } else if (payment === 'card') {
      const num = card.number.replace(/\s/g, '');
      if (num.length < 13 || num.length > 19) { toast.error('Enter a valid card number'); return false; }
      if (!/^\d{2}\/\d{2}$/.test(card.expiry)) { toast.error('Enter expiry as MM/YY'); return false; }
      if (card.cvv.length < 3) { toast.error('Enter a valid CVV'); return false; }
      if (!card.holder.trim()) { toast.error('Enter cardholder name'); return false; }
    } else if (payment === 'netbanking' && !selectedBank) {
      toast.error('Select a bank'); return false;
    } else if (payment === 'wallet' && !selectedWallet) {
      toast.error('Select a wallet'); return false;
    }
    return true;
  };

  const handleOrder = () => {
    if (!form.name.trim() || !form.phone.trim() || !form.coach.trim() || !form.seat.trim()) {
      toast.error('Please fill all passenger details');
      return;
    }
    if (form.phone.length !== 10) {
      toast.error('Enter a valid 10-digit phone number');
      return;
    }
    if (!validatePayment()) return;

    setProcessing(true);
    // Simulate payment processing
    setTimeout(() => {
      setProcessing(false);
      clearCart();
      navigate('/track');
      toast.success('Payment successful! Order placed 🎉');
    }, 2000);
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
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-5">
              {paymentMethods.map(m => (
                <button
                  key={m.id}
                  onClick={() => setPayment(m.id)}
                  className={`flex items-center gap-2 p-3 rounded-lg border-2 transition-colors text-sm font-medium ${payment === m.id ? 'border-primary bg-primary/5' : 'border-border hover:border-muted-foreground/30'}`}
                >
                  <m.icon className="h-5 w-5 shrink-0" />
                  {m.label}
                </button>
              ))}
            </div>

            {/* UPI */}
            {payment === 'upi' && (
              <div className="space-y-3">
                <label className="text-sm text-muted-foreground block">UPI ID</label>
                <input
                  type="text"
                  value={upiId}
                  onChange={e => setUpiId(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg bg-background border border-border focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                  placeholder="yourname@upi"
                />
                <p className="text-xs text-muted-foreground">Supported: Google Pay, PhonePe, Paytm, BHIM</p>
              </div>
            )}

            {/* Card */}
            {payment === 'card' && (
              <div className="space-y-3">
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">Card Number</label>
                  <input
                    type="text"
                    value={card.number}
                    onChange={e => setCard({ ...card, number: e.target.value.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim().slice(0, 19) })}
                    className="w-full px-3 py-2.5 rounded-lg bg-background border border-border focus:outline-none focus:ring-2 focus:ring-primary text-sm font-mono"
                    placeholder="1234 5678 9012 3456"
                  />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">Cardholder Name</label>
                  <input
                    type="text"
                    value={card.holder}
                    onChange={e => setCard({ ...card, holder: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-lg bg-background border border-border focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                    placeholder="Name on card"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-sm text-muted-foreground mb-1 block">Expiry</label>
                    <input
                      type="text"
                      value={card.expiry}
                      onChange={e => {
                        let v = e.target.value.replace(/\D/g, '').slice(0, 4);
                        if (v.length >= 3) v = v.slice(0, 2) + '/' + v.slice(2);
                        setCard({ ...card, expiry: v });
                      }}
                      className="w-full px-3 py-2.5 rounded-lg bg-background border border-border focus:outline-none focus:ring-2 focus:ring-primary text-sm font-mono"
                      placeholder="MM/YY"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground mb-1 block">CVV</label>
                    <input
                      type="password"
                      value={card.cvv}
                      onChange={e => setCard({ ...card, cvv: e.target.value.replace(/\D/g, '').slice(0, 4) })}
                      className="w-full px-3 py-2.5 rounded-lg bg-background border border-border focus:outline-none focus:ring-2 focus:ring-primary text-sm font-mono"
                      placeholder="•••"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Net Banking */}
            {payment === 'netbanking' && (
              <div className="space-y-3">
                <label className="text-sm text-muted-foreground block">Select Bank</label>
                <div className="grid grid-cols-2 gap-2">
                  {banks.map(bank => (
                    <button
                      key={bank}
                      onClick={() => setSelectedBank(bank)}
                      className={`p-3 rounded-lg border text-sm text-left transition-colors ${selectedBank === bank ? 'border-primary bg-primary/5 font-medium' : 'border-border hover:border-muted-foreground/30'}`}
                    >
                      {bank}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Wallet */}
            {payment === 'wallet' && (
              <div className="space-y-3">
                <label className="text-sm text-muted-foreground block">Select Wallet</label>
                <div className="grid grid-cols-2 gap-2">
                  {wallets.map(w => (
                    <button
                      key={w}
                      onClick={() => setSelectedWallet(w)}
                      className={`p-3 rounded-lg border text-sm text-left transition-colors ${selectedWallet === w ? 'border-primary bg-primary/5 font-medium' : 'border-border hover:border-muted-foreground/30'}`}
                    >
                      {w}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* COD */}
            {payment === 'cod' && (
              <p className="text-sm text-muted-foreground">Pay with cash when your food is delivered to your seat.</p>
            )}

            <div className="flex items-center gap-2 mt-4 text-xs text-muted-foreground">
              <ShieldCheck className="h-4 w-4" />
              <span>Your payment information is secure and encrypted</span>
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
          <button
            onClick={handleOrder}
            disabled={processing}
            className="w-full gradient-primary text-primary-foreground py-3 rounded-lg font-semibold mt-6 hover:opacity-90 transition-opacity disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {processing ? (
              <>
                <span className="h-4 w-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                Processing Payment...
              </>
            ) : (
              <>
                <Lock className="h-4 w-4" />
                Pay ₹{grandTotal}
              </>
            )}
          </button>
        </div>
      </div>
    </main>
  );
};

export default Checkout;
