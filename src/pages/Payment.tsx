import { useState, useEffect } from 'react';
import { useCart } from '@/context/CartContext';
import { supabase } from '@/supabaseClient';
import { useNavigate } from 'react-router-dom';
import { CreditCard, Smartphone, Building, Banknote, Wallet, ShieldCheck, Lock, ArrowLeft, Tag } from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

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
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes

  // Use stored pricing from checkout
  const pricingData = sessionStorage.getItem('orderPricing');
  const pricing = pricingData ? JSON.parse(pricingData) : null;
  const isGroupOrder = sessionStorage.getItem('isGroupOrder') === 'true';

  const discount = pricing?.discount ?? 0;
  const discountedSubtotal = pricing?.subtotal ?? (totalPrice - discount);
  const deliveryCharge = pricing?.deliveryCharge ?? (discountedSubtotal > 299 ? 0 : 30);
  const tax = pricing?.tax ?? Math.round(discountedSubtotal * 0.05);
  const grandTotal = pricing?.grandTotal ?? (discountedSubtotal + deliveryCharge + tax);

  useEffect(() => {
    if (items.length === 0 && !isGroupOrder) {
      navigate('/cart');
      return;
    }

    if (timeLeft <= 0) {
      toast.error("Payment session expired!");
      navigate('/cart');
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, items.length, navigate, isGroupOrder]);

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

  const handlePay = async () => {
    if (!validatePayment()) return;
    setProcessing(true);
    
    try {
      const passenger = JSON.parse(sessionStorage.getItem('passenger') || '{}');
      const pnrData = JSON.parse(localStorage.getItem('currentPnrDetails') || '{}');
      const deliveryStation = localStorage.getItem('deliveryStation') || 'Unknown Station';
      const cashback = appliedOffer?.id === 'o3' && payment === 'upi' ? 50 : 0;
      
      const pendingGroupItemsRaw = sessionStorage.getItem('pendingGroupItems');
      const pendingGroupItems = pendingGroupItemsRaw ? JSON.parse(pendingGroupItemsRaw) : [];

      // Find the expected arrival time at the delivery station
      let expectedArrival = '--:--';
      if (pnrData.route && Array.isArray(pnrData.route)) {
          const stationStop = pnrData.route.find((r: any) => r.name === deliveryStation || r.code === deliveryStation);
          if (stationStop) {
              expectedArrival = stationStop.arrival !== '--' ? stationStop.arrival : stationStop.departure;
          } else {
             // fallback mock time
             const now = new Date();
             now.setMinutes(now.getMinutes() + 45);
             expectedArrival = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false });
          }
      }

      const orderDetails = {
        orderId: `RB${Date.now().toString().slice(-10)}`,
        items: isGroupOrder ? pendingGroupItems : items.map(i => ({ name: i.name, quantity: i.quantity, price: i.price, restaurant: i.restaurant || 'Train Eats Default' })),
        expectedArrival,
        subtotal: discountedSubtotal + discount, 
        discount,
        delivery: deliveryCharge,
        tax,
        total: grandTotal,
        cashback,
        paymentMethod: payment,
        appliedOffer: appliedOffer ? { title: appliedOffer.title, code: appliedOffer.code } : null,
        passenger: { name: passenger.name || '', phone: passenger.phone || '', email: passenger.email || '', coach: passenger.coach || '', seat: passenger.seat || '' },
        pnr: pnrData.pnr || 'DEMO_PNR',
        trainNumber: pnrData.trainNumber || 'DEMO_TRAIN',
        trainName: pnrData.trainName || 'Train Express',
        deliveryStation: deliveryStation,
        restaurant_id: items[0]?.restaurant || 'Vendor-1', // Defaulting vendor ID based on first item
        placedAt: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
        isGroupOrder: isGroupOrder,
        passengerCount: isGroupOrder ? 2 : 1 // just a quick mock fallback since true count is in DB
      };

      sessionStorage.setItem('pendingOrderData', JSON.stringify(orderDetails));
      sessionStorage.removeItem('passenger');
      sessionStorage.removeItem('orderPricing');
      sessionStorage.removeItem('isGroupOrder');
      setProcessing(false);
      clearCart();
      
      // Navigate to the external-looking Gateway instead of directly confirming
      navigate('/gateway');
      
    } catch (e) {
      console.error(e);
      setProcessing(false);
      toast.error('Payment processing failed. Please try again.');
    }
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formattedTime =
  `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;

  return (
    <main className="container mx-auto px-4 py-8 max-w-3xl">
      <button onClick={() => navigate('/checkout')} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors">
        <ArrowLeft className="h-4 w-4" /> Back to Checkout
      </button>

      <h1 className="text-3xl font-bold mb-2">Payment</h1>
      <p className="text-muted-foreground mb-6">Step 2 of 2 — Choose payment method</p>

      <div className="mb-6 text-red-500 font-semibold">
        Payment expires in: {formattedTime}
        </div>

      {appliedOffer && (
        <div className="flex items-center gap-2 bg-success/10 text-success rounded-lg px-4 py-2.5 mb-6 text-sm font-medium">
          <Tag className="h-4 w-4" />
          <span>{appliedOffer.title} — <span className="font-mono">{appliedOffer.code}</span> applied!
          {appliedOffer.id === 'o3' && ' (Pay via UPI for ₹50 cashback)'}</span>
        </div>
      )}

      <div className="space-y-4 max-w-2xl mx-auto">
        <div className="space-y-3">
          {paymentMethods.map(m => (
            <div key={m.id} className={`border rounded-xl overflow-hidden transition-all ${payment === m.id ? 'border-primary ring-1 ring-primary/20' : 'border-border'}`}>
              <button
                onClick={() => setPayment(m.id)}
                className="w-full flex items-center justify-between p-4 bg-card hover:bg-muted/50 transition-colors text-left"
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${payment === m.id ? 'bg-primary/10 text-primary' : 'bg-muted text-foreground'}`}>
                    <m.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm">{m.label}</p>
                    <p className="text-xs text-muted-foreground">{m.desc}</p>
                  </div>
                </div>
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${payment === m.id ? 'border-primary' : 'border-muted-foreground'}`}>
                  {payment === m.id && <div className="w-2.5 h-2.5 rounded-full bg-primary" />}
                </div>
              </button>

              <AnimatePresence>
                {payment === m.id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="p-4 bg-muted/20 border-t">
                      {payment === 'upi' && (
                        <div className="space-y-3">
                          <label className="text-sm font-medium block">UPI ID</label>
                          <input type="text" value={upiId} onChange={e => setUpiId(e.target.value)} className={inputClass} placeholder="yourname@upi" />
                          <p className="text-xs text-muted-foreground">Supported: Google Pay, PhonePe, Paytm, BHIM UPI</p>
                        </div>
                      )}

                      {payment === 'card' && (
                        <div className="space-y-4">
                          <div>
                            <label className="text-sm font-medium mb-1 block">Card Number</label>
                            <input type="text" value={card.number} onChange={e => setCard({ ...card, number: e.target.value.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim().slice(0, 19) })} className={`${inputClass} font-mono`} placeholder="1234 5678 9012 3456" />
                          </div>
                          <div>
                            <label className="text-sm font-medium mb-1 block">Cardholder Name</label>
                            <input type="text" value={card.holder} onChange={e => setCard({ ...card, holder: e.target.value })} className={inputClass} placeholder="Name on card" />
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="text-sm font-medium mb-1 block">Expiry</label>
                              <input type="text" value={card.expiry} onChange={e => { let v = e.target.value.replace(/\D/g, '').slice(0, 4); if (v.length >= 3) v = v.slice(0, 2) + '/' + v.slice(2); setCard({ ...card, expiry: v }); }} className={`${inputClass} font-mono`} placeholder="MM/YY" />
                            </div>
                            <div>
                              <label className="text-sm font-medium mb-1 block">CVV</label>
                              <input type="password" value={card.cvv} onChange={e => setCard({ ...card, cvv: e.target.value.replace(/\D/g, '').slice(0, 4) })} className={`${inputClass} font-mono`} placeholder="•••" />
                            </div>
                          </div>
                        </div>
                      )}

                      {payment === 'netbanking' && (
                        <div className="grid grid-cols-2 gap-2">
                          {banks.map(bank => (
                            <button key={bank} onClick={() => setSelectedBank(bank)} className={`p-3 rounded-lg border bg-background text-sm text-left transition-colors ${selectedBank === bank ? 'border-primary ring-1 ring-primary font-medium' : 'border-border hover:border-muted-foreground/30'}`}>{bank}</button>
                          ))}
                        </div>
                      )}

                      {payment === 'wallet' && (
                        <div className="grid grid-cols-2 gap-2">
                          {wallets.map(w => (
                            <button key={w} onClick={() => setSelectedWallet(w)} className={`p-3 rounded-lg border bg-background text-sm text-left transition-colors ${selectedWallet === w ? 'border-primary ring-1 ring-primary font-medium' : 'border-border hover:border-muted-foreground/30'}`}>{w}</button>
                          ))}
                        </div>
                      )}

                      {payment === 'cod' && (
                        <p className="text-sm text-muted-foreground">Pay with cash when your food is delivered to your seat. No online payment required.</p>
                      )}

                      <div className="flex items-center gap-2 mt-5 text-xs text-muted-foreground">
                        <ShieldCheck className="h-4 w-4 text-green-600" />
                        <span>256-bit SSL encrypted · Your data is safe</span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>

        {/* Pay summary */}
        <div className="bg-card rounded-xl border p-5 shadow-sm">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-muted-foreground">Subtotal</span><span>₹{totalPrice}</span>
          </div>
          {discount > 0 && (
            <div className="flex justify-between text-sm mb-2 text-success">
              <span>Discount ({appliedOffer?.code})</span><span>-₹{discount}</span>
            </div>
          )}
          <div className="flex justify-between text-sm mb-2">
            <span className="text-muted-foreground">Delivery Charge</span><span>{deliveryCharge === 0 ? 'FREE' : `₹${deliveryCharge}`}</span>
          </div>
          <div className="flex justify-between text-sm mb-3">
            <span className="text-muted-foreground">GST (5%)</span><span>₹{tax}</span>
          </div>
          <div className="border-t pt-3 flex justify-between font-bold text-lg">
            <span>Total Payable</span><span>₹{grandTotal}</span>
          </div>
          
          <button
            onClick={handlePay}
            disabled={processing}
            className="w-full gradient-primary text-primary-foreground py-3.5 rounded-xl font-bold mt-5 hover:shadow-lg hover:opacity-90 transition-all disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {processing ? (
              <>
                <span className="h-4 w-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <Lock className="h-4 w-4" />
                Pay ₹{grandTotal} securely
              </>
            )}
          </button>
        </div>
      </div>
    </main>
  );
};

export default Payment;
