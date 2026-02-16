import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Clock, ChefHat, Truck, MapPin, Receipt, User } from 'lucide-react';
import { motion } from 'framer-motion';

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

const OrderTracking = () => {
  const navigate = useNavigate();
  const [order, setOrder] = useState<OrderDetails | null>(null);

  useEffect(() => {
    const data = sessionStorage.getItem('lastOrder');
    if (data) setOrder(JSON.parse(data));
  }, []);

  return (
    <main className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-2">Track Your Order</h1>
      <p className="text-muted-foreground mb-8">
        {order ? `Order #${order.orderId}` : 'Order #RB20260213001'}
      </p>

      <div className="max-w-xl mx-auto">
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
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${step.done ? 'gradient-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
                    <step.icon className="h-5 w-5" />
                  </div>
                  {i < steps.length - 1 && (
                    <div className={`w-0.5 h-16 ${step.done ? 'bg-primary' : 'bg-border'}`} />
                  )}
                </div>
                <div className="pb-10">
                  <h3 className={`font-semibold text-sm ${step.done ? '' : 'text-muted-foreground'}`}>{step.label}</h3>
                  <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                    <Clock className="h-3 w-3" /> {step.time}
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
              {order.items.map((item, i) => (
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
                <div className="flex justify-between"><span className="text-muted-foreground">Delivery Station</span><span>Nagpur Junction</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Expected Arrival</span><span>1:05 PM</span></div>
              </>
            )}
          </div>
        </motion.div>
      </div>
    </main>
  );
};

export default OrderTracking;
