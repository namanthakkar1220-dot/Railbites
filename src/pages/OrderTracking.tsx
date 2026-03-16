import { useEffect, useState, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Clock, ChefHat, Truck, MapPin, Receipt, User, Train, AlertTriangle, Store, Download, Compass, Navigation, MessageSquare, DollarSign, AlertCircle, ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
export interface PnrDetails {
  pnr: string;
  trainName: string;
  trainNumber: string;
  route: {
    station: string;
    code: string;
    arrival: string;
    departure: string;
    day: number;
    distance: number;
  }[];
}
import { toast } from 'sonner';
import { generateInvoicePDF } from '@/utils/generateInvoice';

interface OrderDetails {
  orderId: string;
  items: { name: string; quantity: number; price: number }[];
  subtotal: number;
  delivery: number;
  tax: number;
  total: number;
  paymentMethod: string;
  passenger: { name: string; phone: string; coach: string; seat: string };
  placedAt: string;
}

const steps = [
  { label: 'Order Confirmed', icon: CheckCircle2, time: '12:30 PM', done: true },
  { label: 'Preparing Food', icon: ChefHat, time: '12:35 PM', done: true },
  { label: 'Out for Delivery', icon: Truck, time: '12:50 PM', done: false },
  { label: 'Delivered at Seat', icon: MapPin, time: 'ETA 1:05 PM', done: false },
];

function parseStationTime(timeStr: string): Date | null {
  if (!timeStr || timeStr === '--') return null;
  const now = new Date();
  const [h, m] = timeStr.split(':').map(Number);
  if (isNaN(h) || isNaN(m)) return null;
  const t = new Date(now);
  t.setHours(h, m, 0, 0);
  // If the time appears to be earlier today, assume it's tomorrow
  if (t.getTime() < now.getTime() - 60 * 60 * 1000) {
    t.setDate(t.getDate() + 1);
  }
  return t;
}

function formatCountdown(ms: number) {
  if (ms <= 0) return { h: '00', m: '00', s: '00' };
  const totalSec = Math.floor(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return {
    h: String(h).padStart(2, '0'),
    m: String(m).padStart(2, '0'),
    s: String(s).padStart(2, '0'),
  };
}

// For demo: simulate a "current position" midway through route
function getNextStation(pnr: PnrDetails) {
  if (!pnr.route || pnr.route.length === 0) {
    // Return a dummy safe value if route is empty
    return { 
      stop: { station: 'Destination', arrival: '--', departure: '--', code: 'END', day: 1, distance: 0 }, 
      time: new Date(Date.now() + 25 * 60 * 1000) 
    };
  }

  const now = new Date();
  // Try to find a station whose arrival is in the future
  for (const stop of pnr.route) {
    const t = parseStationTime(stop.arrival !== '--' ? stop.arrival : stop.departure);
    if (t && t.getTime() > now.getTime()) {
      return { stop, time: t };
    }
  }
  // Fallback: simulate next station ~25 min from now for demo
  const fallback = pnr.route[Math.min(1, pnr.route.length - 1)];
  const demoTime = new Date(now.getTime() + 25 * 60 * 1000);
  return { stop: fallback, time: demoTime };
}

const StationCountdown = ({ pnr }: { pnr: PnrDetails }) => {
  const next = useMemo(() => getNextStation(pnr), [pnr]);
  const [remaining, setRemaining] = useState(() => next.time.getTime() - Date.now());

  useEffect(() => {
    const interval = setInterval(() => {
      setRemaining(next.time.getTime() - Date.now());
    }, 1000);
    return () => clearInterval(interval);
  }, [next]);

  const { h, m, s } = formatCountdown(remaining);
  const isUrgent = remaining > 0 && remaining < 10 * 60 * 1000; // < 10 min
  const arrived = remaining <= 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-xl border p-5 mb-6 ${isUrgent ? 'border-destructive/40 bg-destructive/5' : 'border-primary/20 bg-primary/5'}`}
    >
      <div className="flex items-center gap-2 mb-3">
        <Train className={`h-4 w-4 ${isUrgent ? 'text-destructive' : 'text-primary'}`} />
        <span className={`text-sm font-semibold ${isUrgent ? 'text-destructive' : 'text-primary'}`}>
          {arrived ? 'Train has arrived!' : 'Next Station Arrival'}
        </span>
        {isUrgent && (
          <span className="ml-auto flex items-center gap-1 text-xs text-destructive font-medium animate-pulse">
            <AlertTriangle className="h-3.5 w-3.5" /> Order now!
          </span>
        )}
      </div>

      <div className="flex items-center justify-between mb-3">
        <div>
          <p className="font-bold text-base">{next.stop.station}</p>
          <p className="text-xs text-muted-foreground">
            {next.stop.arrival !== '--' ? `Arrives ${next.stop.arrival}` : `Departs ${next.stop.departure}`}
          </p>
        </div>
        <div className={`text-right text-xs font-medium px-2 py-1 rounded-md ${isUrgent ? 'bg-destructive/10 text-destructive' : 'bg-primary/10 text-primary'}`}>
          {pnr.trainName}
        </div>
      </div>

      {arrived ? (
        <div className="text-center py-2 text-sm font-medium text-success">
          🚉 Train is at the station — your food will be delivered shortly!
        </div>
      ) : (
        <div className="flex gap-3 justify-center">
          {[{ val: h, label: 'hrs' }, { val: m, label: 'min' }, { val: s, label: 'sec' }].map(({ val, label }) => (
            <div key={label} className="flex flex-col items-center">
              <AnimatePresence mode="popLayout">
                <motion.div
                  key={val}
                  initial={{ y: -8, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 8, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className={`w-14 h-14 rounded-xl flex items-center justify-center text-2xl font-bold tabular-nums shadow-sm ${isUrgent ? 'bg-destructive text-destructive-foreground' : 'bg-primary text-primary-foreground'}`}
                >
                  {val}
                </motion.div>
              </AnimatePresence>
              <span className="text-[10px] text-muted-foreground mt-1 uppercase tracking-wider">{label}</span>
            </div>
          ))}
        </div>
      )}

      {/* Route mini-map */}
      <div className="flex gap-1 overflow-x-auto pt-4 pb-1">
        {pnr.route.map((stop, i) => {
          const isNext = stop.station === next.stop.station;
          return (
            <div key={i} className="flex items-center gap-1 shrink-0">
              <div className="text-center">
                <div className={`text-[10px] font-semibold ${isNext ? (isUrgent ? 'text-destructive' : 'text-primary') : 'text-muted-foreground'}`}>
                  {stop.code}
                </div>
                <div className={`w-2.5 h-2.5 rounded-full mx-auto my-1 ${isNext ? (isUrgent ? 'bg-destructive ring-2 ring-destructive/30' : 'bg-primary ring-2 ring-primary/30') : 'bg-muted-foreground/40'}`} />
              </div>
              {i < pnr.route.length - 1 && (
                <div className={`w-6 h-0.5 mb-1 ${i < pnr.route.indexOf(next.stop) ? 'bg-primary/60' : 'bg-border'}`} />
              )}
            </div>
          );
        })}
      </div>
    </motion.div>
  );
};

const OrderTracking = () => {
  const navigate = useNavigate();
  const [order, setOrder] = useState<any>(null);
  const [pnr, setPnr] = useState<PnrDetails | null>(null);
  const prevOrderRef = useRef<any>(null);

  const fetchRealTimeStatus = async () => {
    try {
      // In a real app we'd get the actual PNR from the session. 
      const pnrData = JSON.parse(sessionStorage.getItem('pnrDetails') || '{}');
      if (!pnrData.pnr) return;

      const response = await fetch(`http://localhost:5000/api/orders/${pnrData.pnr}`);
      const data = await response.json();

      if (data.success && data.orders.length > 0) {
        const newOrder = data.orders[0]; // highest/latest order
        
        setOrder((currentOrder: any) => {
          // Detect status change to ACCEPTED
          if (
            currentOrder && 
            currentOrder.order_status === 'PLACED' && 
            newOrder.order_status === 'ACCEPTED'
          ) {
            const vendorName = newOrder.vendor_id ? newOrder.vendor_id.replace('Accepted by: ', '') : 'Vendor';
            toast.success(`🎉 Great news! ${vendorName} has accepted your order. They are preparing your food now!`, {
              duration: 8000,
              icon: '👨‍🍳',
            });
          }
          return newOrder;
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    // Initial fetch
    fetchRealTimeStatus();
    const pnrData = sessionStorage.getItem('pnrDetails');
    if (pnrData) setPnr(JSON.parse(pnrData));

    // Poll every 5 seconds for live UI updates!
    const interval = setInterval(fetchRealTimeStatus, 5000);
    return () => clearInterval(interval);
  }, []);

  // Map backend status to UI steps
  const getDynamicSteps = () => {
    const s = order?.order_status || 'PLACED';
    
    // Status severity ranking
    const statusLevels = ['PLACED', 'ACCEPTED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED'];
    const currentLevel = statusLevels.indexOf(s);

    const meta = order?.items?.find((i: any) => i._meta) || {};
    const expectedArrival = meta.expectedArrival || 'TBD';
    const vendorName = order?.vendor_id ? order.vendor_id.replace('Accepted by: ', '') : '';

    return [
      { label: 'Order Placed', icon: CheckCircle2, time: 'Pending', done: currentLevel >= 0 },
      { label: vendorName ? `Accepted by ${vendorName}` : 'Vendor Accepted', icon: Store, time: 'Confirmed', done: currentLevel >= 1 },
      { label: 'Preparing Food', icon: ChefHat, time: 'Cooking', done: currentLevel >= 2 },
      { label: 'Out for Delivery', icon: Truck, time: `Seat ETA: ${expectedArrival}`, done: currentLevel >= 3 },
      { label: 'Delivered at Seat', icon: MapPin, time: 'Arrived', done: currentLevel >= 4 },
    ];
  };

  const steps = getDynamicSteps();

  return (
    <main className="container mx-auto px-4 py-8">
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </button>
      </div>
      
      <h1 className="text-3xl font-bold mb-2">Track Your Order</h1>
      <p className="text-muted-foreground mb-6">
        {order ? `PNR #${order.pnr_number}` : 'Loading...'}
      </p>

      <div className="max-w-xl mx-auto">
        {/* Station countdown — shown when PNR is available */}
        {pnr && <StationCountdown pnr={pnr} />}

        {/* Progress steps */}
        <div className="bg-card rounded-xl border p-8">
          <div className="space-y-0">
            {steps.map((step, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.15 }}
                className="flex gap-4"
              >
                <div className="flex flex-col items-center">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${step.done ? 'gradient-primary text-primary-foreground shadow-md' : 'bg-muted text-muted-foreground'}`}>
                    <step.icon className={`h-5 w-5 ${step.done && i === steps.filter(s => s.done).length -1 ? 'animate-pulse' : ''}`} />
                  </div>
                  {i < steps.length - 1 && (
                    <div className={`w-0.5 h-16 ${step.done ? 'bg-primary' : 'bg-border'}`} />
                  )}
                </div>
                <div className="pb-10">
                  <h3 className={`font-semibold text-sm ${step.done ? 'text-foreground' : 'text-muted-foreground'}`}>{step.label}</h3>
                  <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                    <Clock className="h-3 w-3" /> {step.done ? step.time : 'Waiting...'}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Ordered items */}
        {order && order.items.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-card rounded-xl border p-6 mt-6"
          >
            <div className="flex items-center gap-2 mb-4">
              <Receipt className="h-5 w-5 text-primary" />
              <h3 className="font-bold">Ordered Items</h3>
            </div>
            <div className="space-y-2">
              {(order.items || []).filter((item: any) => !item._meta).map((item: any, i: number) => (
                <div key={i} className="flex justify-between text-sm">
                  <span>{item.name} × {item.quantity}</span>
                  <span className="font-medium">₹{item.price * item.quantity}</span>
                </div>
              ))}
            </div>
            <div className="border-t mt-3 pt-3 flex justify-between font-bold text-sm">
              <span>Total</span>
              <span>₹{order.total}</span>
            </div>
          </motion.div>
        )}

        {/* Passenger / delivery details */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          className="bg-card rounded-xl border p-6 mt-6"
        >
          <div className="flex items-center gap-2 mb-3">
            <User className="h-5 w-5 text-primary" />
            <h3 className="font-bold">Delivery Details</h3>
          </div>
          <div className="space-y-2 text-sm">
            {order ? (
              <>
                <div className="flex justify-between"><span className="text-muted-foreground">Passenger</span><span>{order.passenger.name}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Phone</span><span>{order.passenger.phone}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Coach / Seat</span><span>{order.passenger.coach} / {order.passenger.seat}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Payment</span><span className="capitalize">{order.paymentMethod}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Placed At</span><span>{order.placedAt}</span></div>
              </>
            ) : (
              <>
                <div className="flex justify-between"><span className="text-muted-foreground">Train</span><span>Rajdhani Express (12951)</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Coach / Seat</span><span>S4 / 42</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Delivery Station</span><span>Kanpur Central</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Expected Arrival</span><span>1:05 PM</span></div>
              </>
            )}
            
            {/* Action Buttons */}
            <div className="pt-4 mt-2 border-t space-y-3">
              {/* Primary Actions */}
              <div className="flex flex-col sm:flex-row gap-3">
                <button 
                  onClick={() => {
                    if (pnr) {
                      navigate(`/route?train=${pnr.trainNumber}`);
                    } else {
                      toast.info("Navigating to live tracker...");
                      setTimeout(() => navigate("/dashboard"), 1000);
                    }
                  }}
                  className="flex flex-1 items-center justify-center gap-2 px-4 py-2 bg-primary/10 text-primary rounded-lg text-sm font-medium hover:bg-primary/20 transition-colors"
                  title="See live train timetable"
                >
                  <Compass className="h-4 w-4" /> Track Live Train
                </button>
                
                <button 
                  onClick={() => {
                    toast.success("Opening Live GPS Tracking...");
                    setTimeout(() => navigate("/live-tracking"), 1000);
                  }}
                  className="flex flex-1 items-center justify-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg text-sm font-medium hover:bg-blue-600 transition-colors"
                  title="Track delivery partner in real-time"
                >
                  <Navigation className="h-4 w-4" /> Live GPS Tracking
                </button>
              </div>

              {/* Secondary Actions */}
              <div className="flex flex-col sm:flex-row gap-3">
                <button 
                  onClick={() => {
                    let activeOrder = order;
                    if (!activeOrder) {
                      const stored = sessionStorage.getItem('lastOrder');
                      if (stored) activeOrder = JSON.parse(stored);
                    }
                    
                    if (!activeOrder) {
                      toast.error("Order details still loading. Please wait a moment.");
                      return;
                    }
                    toast.success("Downloading Invoice PDF...");
                    try {
                      generateInvoicePDF(activeOrder);
                    } catch (e) {
                      toast.error("Failed to generate PDF");
                      console.error(e);
                    }
                  }}
                  className="flex flex-1 items-center justify-center gap-2 px-4 py-2 border rounded-lg text-sm font-medium hover:bg-muted transition-colors"
                  title="Download your order receipt"
                >
                  <Download className="h-4 w-4" /> Download Invoice
                </button>
              </div>

              {/* Support Actions */}
              <div className="flex flex-col sm:flex-row gap-3 pt-3 border-t">
                <button 
                  onClick={() => {
                    toast.info("Opening Order Issues...");
                    setTimeout(() => navigate("/order-issues"), 1000);
                  }}
                  className="flex flex-1 items-center justify-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg text-sm font-medium hover:bg-orange-600 transition-colors"
                  title="Report order issues"
                >
                  <AlertCircle className="h-4 w-4" /> Report Issues
                </button>
                
                <button 
                  onClick={() => {
                    toast.info("Opening Refund System...");
                    setTimeout(() => navigate("/refunds"), 1000);
                  }}
                  className="flex flex-1 items-center justify-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg text-sm font-medium hover:bg-green-600 transition-colors"
                  title="Request refund"
                >
                  <DollarSign className="h-4 w-4" /> Request Refund
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </main>
  );
};

export default OrderTracking;
