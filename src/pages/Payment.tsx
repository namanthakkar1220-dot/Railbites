import { useState, useEffect } from 'react';
import { useCart } from '@/context/CartContext';
import { useNavigate } from 'react-router-dom';
import { CreditCard, Smartphone, Building, Banknote, Wallet, ShieldCheck, Lock, ArrowLeft, Tag } from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

const paymentMethods = [
  { id: 'upi', label: 'UPI', icon: Smartphone, desc: 'Google Pay, PhonePe, Paytm' },
  { id: 'card', label: 'Card', icon: CreditCard, desc: 'Credit or Debit Card' },
  { id: 'netbanking', label: 'Net Banking', icon: Building, desc: 'All major banks' },
  { id: 'wallet', label: 'Wallet', icon: Wallet, desc: 'Paytm, Amazon Pay & more' },
  { id: 'cod', label: 'Cash on Delivery', icon: Banknote, desc: 'Pay at your seat' },
];

const banks = [
  'State Bank of India', 'HDFC Bank', 'ICICI Bank', 'Axis Bank',
  'Kotak Mahindra Bank', 'Bank of Baroda', 'Punjab National Bank', 'Yes Bank',
];

const wallets = ['Paytm', 'PhonePe', 'Amazon Pay', 'MobiKwik', 'Freecharge'];

const inputClass = "w-full px-3 py-2.5 rounded-lg bg-background border border-border focus:outline-none focus:ring-2 focus:ring-primary text-sm";

const Payment = () => {
  const { items, totalPrice, clearCart, appliedOffer } = useCart();
  const navigate = useNavigate();
  const [payment, setPayment] = useState('upi');
  const [upiId, setUpiId] = useState('');
  const [card, setCard] = useState({ number: '', expiry: '', cvv: '', holder: '' });
  const [selectedBank, setSelectedBank] = useState('');
  const [selectedWallet, setSelectedWallet] = useState('');
  const [processing, setProcessing] = useState(false);

  // Use stored pricing from checkout
  const pricingData = sessionStorage.getItem('orderPricing');
  const pricing = pricingData ? JSON.parse(pricingData) : null;

  const discount = pricing?.discount ?? 0;
  const discountedSubtotal = totalPrice - discount;
  const deliveryCharge = pricing?.deliveryCharge ?? (totalPrice > 299 ? 0 : 30);
  const tax = pricing?.tax ?? Math.round(totalPrice * 0.05);
  const grandTotal = pricing?.grandTotal ?? (discountedSubtotal + deliveryCharge + tax);

  useEffect(() => {
    const passenger = sessionStorage.getItem('passenger');
    if (!passenger || items.length === 0) {
      navigate('/checkout');
    }
  }, [items, navigate]);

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

  const handlePay = () => {
    if (!validatePayment()) return;
    setProcessing(true);
    setTimeout(() => {
      const passenger = JSON.parse(sessionStorage.getItem('passenger') || '{}');
      const cashback = appliedOffer?.id === 'o3' && payment === 'upi' ? 50 : 0;
      const orderDetails = {
        orderId: `RB${Date.now().toString().slice(-10)}`,
        items: items.map(i => ({ name: i.name, quantity: i.quantity, price: i.price })),
        subtotal: totalPrice,
        discount,
        delivery: deliveryCharge,
        tax,
        total: grandTotal,
        cashback,
        paymentMethod: payment,
        appliedOffer: appliedOffer ? { title: appliedOffer.title, code: appliedOffer.code } : null,
        passenger: { name: passenger.name || '', phone: passenger.phone || '', email: passenger.email || '', coach: passenger.coach || '', seat: passenger.seat || '' },
        placedAt: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      };
      sessionStorage.setItem('lastOrder', JSON.stringify(orderDetails));
      sessionStorage.removeItem('passenger');
      sessionStorage.removeItem('orderPricing');
      setProcessing(false);
      clearCart();
      navigate('/order-confirmation');
      const msg = cashback > 0 ? `Payment successful! ₹${cashback} cashback credited 🎉` : 'Payment successful! Order placed 🎉';
      toast.success(msg);
    }, 2000);
  };

  return (
    <main className="container mx-auto px-4 py-8 max-w-3xl">
      <button onClick={() => navigate('/checkout')} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors">
        <ArrowLeft className="h-4 w-4" /> Back to Checkout
      </button>

      <h1 className="text-3xl font-bold mb-2">Payment</h1>
      <p className="text-muted-foreground mb-6">Step 2 of 2 — Choose payment method</p>

      {appliedOffer && (
        <div className="flex items-center gap-2 bg-success/10 text-success rounded-lg px-4 py-2.5 mb-6 text-sm font-medium">
          <Tag className="h-4 w-4" />
          <span>{appliedOffer.title} — <span className="font-mono">{appliedOffer.code}</span> applied!
          {appliedOffer.id === 'o3' && ' (Pay via UPI for ₹50 cashback)'}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        {/* Payment methods sidebar */}
        <div className="md:col-span-2 space-y-2">
          {paymentMethods.map(m => (
            <button
              key={m.id}
              onClick={() => setPayment(m.id)}
              className={`w-full flex items-center gap-3 p-4 rounded-xl border-2 transition-all text-left ${
                payment === m.id
                  ? 'border-primary bg-primary/5 shadow-sm'
                  : 'border-border hover:border-muted-foreground/30'
              }`}
            >
              <div className={`p-2 rounded-lg ${payment === m.id ? 'bg-primary/10' : 'bg-muted'}`}>
                <m.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold">{m.label}</p>
                <p className="text-xs text-muted-foreground">{m.desc}</p>
              </div>
            </button>
          ))}
        </div>

        {/* Payment form */}
        <div className="md:col-span-3">
          <motion.div
            key={payment}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="bg-card rounded-xl border p-6"
          >
            {/* UPI */}
            {payment === 'upi' && (
              <div className="space-y-4">
                <h3 className="font-bold">Pay via UPI</h3>
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">UPI ID</label>
                  <input type="text" value={upiId} onChange={e => setUpiId(e.target.value)} className={inputClass} placeholder="yourname@upi" />
                </div>
                <p className="text-xs text-muted-foreground">Supported: Google Pay, PhonePe, Paytm, BHIM UPI</p>
              </div>
            )}

            {/* Card */}
            {payment === 'card' && (
              <div className="space-y-4">
                <h3 className="font-bold">Credit / Debit Card</h3>
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">Card Number</label>
                  <input type="text" value={card.number} onChange={e => setCard({ ...card, number: e.target.value.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim().slice(0, 19) })} className={`${inputClass} font-mono`} placeholder="1234 5678 9012 3456" />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">Cardholder Name</label>
                  <input type="text" value={card.holder} onChange={e => setCard({ ...card, holder: e.target.value })} className={inputClass} placeholder="Name on card" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-sm text-muted-foreground mb-1 block">Expiry</label>
                    <input type="text" value={card.expiry} onChange={e => { let v = e.target.value.replace(/\D/g, '').slice(0, 4); if (v.length >= 3) v = v.slice(0, 2) + '/' + v.slice(2); setCard({ ...card, expiry: v }); }} className={`${inputClass} font-mono`} placeholder="MM/YY" />
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground mb-1 block">CVV</label>
                    <input type="password" value={card.cvv} onChange={e => setCard({ ...card, cvv: e.target.value.replace(/\D/g, '').slice(0, 4) })} className={`${inputClass} font-mono`} placeholder="•••" />
                  </div>
                </div>
              </div>
            )}

            {/* Net Banking */}
            {payment === 'netbanking' && (
              <div className="space-y-4">
                <h3 className="font-bold">Net Banking</h3>
                <div className="grid grid-cols-2 gap-2">
                  {banks.map(bank => (
                    <button key={bank} onClick={() => setSelectedBank(bank)} className={`p-3 rounded-lg border text-sm text-left transition-colors ${selectedBank === bank ? 'border-primary bg-primary/5 font-medium' : 'border-border hover:border-muted-foreground/30'}`}>{bank}</button>
                  ))}
                </div>
              </div>
            )}

            {/* Wallet */}
            {payment === 'wallet' && (
              <div className="space-y-4">
                <h3 className="font-bold">Wallet</h3>
                <div className="grid grid-cols-2 gap-2">
                  {wallets.map(w => (
                    <button key={w} onClick={() => setSelectedWallet(w)} className={`p-3 rounded-lg border text-sm text-left transition-colors ${selectedWallet === w ? 'border-primary bg-primary/5 font-medium' : 'border-border hover:border-muted-foreground/30'}`}>{w}</button>
                  ))}
                </div>
              </div>
            )}

            {/* COD */}
            {payment === 'cod' && (
              <div className="space-y-3">
                <h3 className="font-bold">Cash on Delivery</h3>
                <p className="text-sm text-muted-foreground">Pay with cash when your food is delivered to your seat. No online payment required.</p>
              </div>
            )}

            <div className="flex items-center gap-2 mt-5 text-xs text-muted-foreground">
              <ShieldCheck className="h-4 w-4" />
              <span>256-bit SSL encrypted · Your data is safe</span>
            </div>
          </motion.div>

          {/* Pay summary */}
          <div className="bg-card rounded-xl border p-5 mt-4">
            <div className="flex justify-between text-sm mb-1">
              <span className="text-muted-foreground">Subtotal</span><span>₹{totalPrice}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-sm mb-1 text-success">
                <span>Discount ({appliedOffer?.code})</span><span>-₹{discount}</span>
              </div>
            )}
            <div className="flex justify-between text-sm mb-1">
              <span className="text-muted-foreground">Delivery</span><span>{deliveryCharge === 0 ? 'FREE' : `₹${deliveryCharge}`}</span>
            </div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-muted-foreground">GST</span><span>₹{tax}</span>
            </div>
            <div className="border-t pt-2 flex justify-between font-bold text-lg">
              <span>Total</span><span>₹{grandTotal}</span>
            </div>
            <button
              onClick={handlePay}
              disabled={processing}
              className="w-full gradient-primary text-primary-foreground py-3 rounded-lg font-semibold mt-4 hover:opacity-90 transition-opacity disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {processing ? (
                <>
                  <span className="h-4 w-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                  Processing...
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
      </div>
    </main>
  );
};

export default Payment;
