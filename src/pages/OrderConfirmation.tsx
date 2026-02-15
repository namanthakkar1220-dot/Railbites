import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Receipt, MapPin, Clock, ArrowRight } from 'lucide-react';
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

const OrderConfirmation = () => {
  const navigate = useNavigate();
  const [order, setOrder] = useState<OrderDetails | null>(null);

  useEffect(() => {
    const data = sessionStorage.getItem('lastOrder');
    if (!data) {
      navigate('/');
      return;
    }
    setOrder(JSON.parse(data));
  }, [navigate]);

  if (!order) return null;

  return (
    <main className="container mx-auto px-4 py-8 max-w-2xl">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="text-center mb-8"
      >
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-100 dark:bg-green-900/30 mb-4">
          <CheckCircle2 className="h-10 w-10 text-green-600 dark:text-green-400" />
        </div>
        <h1 className="text-3xl font-bold mb-1">Order Confirmed!</h1>
        <p className="text-muted-foreground">Your food is being prepared 🎉</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-card rounded-xl border p-6 mb-4"
      >
        <div className="flex items-center gap-2 mb-4">
          <Receipt className="h-5 w-5 text-primary" />
          <h2 className="font-bold text-lg">Order Receipt</h2>
        </div>

        <div className="flex justify-between text-sm mb-4">
          <span className="text-muted-foreground">Order ID</span>
          <span className="font-mono font-semibold">{order.orderId}</span>
        </div>

        <div className="border-t pt-3 space-y-2 mb-4">
          {order.items.map((item, i) => (
            <div key={i} className="flex justify-between text-sm">
              <span>{item.name} × {item.quantity}</span>
              <span>₹{item.price * item.quantity}</span>
            </div>
          ))}
        </div>

        <div className="border-t pt-3 space-y-1 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Subtotal</span><span>₹{order.subtotal}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Delivery</span><span>{order.delivery === 0 ? 'FREE' : `₹${order.delivery}`}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">GST</span><span>₹{order.tax}</span>
          </div>
          <div className="flex justify-between font-bold text-base border-t pt-2 mt-2">
            <span>Total Paid</span><span>₹{order.total}</span>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t text-sm">
          <span className="text-muted-foreground">Payment Method:</span>{' '}
          <span className="font-medium capitalize">{order.paymentMethod}</span>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35 }}
        className="bg-card rounded-xl border p-6 mb-4"
      >
        <div className="flex items-center gap-2 mb-3">
          <MapPin className="h-5 w-5 text-primary" />
          <h2 className="font-bold text-lg">Delivery Details</h2>
        </div>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between"><span className="text-muted-foreground">Passenger</span><span>{order.passenger.name}</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Phone</span><span>{order.passenger.phone}</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Coach / Seat</span><span>{order.passenger.coach} / {order.passenger.seat}</span></div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="flex items-center gap-2 text-xs text-muted-foreground justify-center mb-6"
      >
        <Clock className="h-3.5 w-3.5" />
        <span>Placed at {order.placedAt}</span>
      </motion.div>

      <button
        onClick={() => navigate('/track')}
        className="w-full gradient-primary text-primary-foreground py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
      >
        Track Your Order <ArrowRight className="h-4 w-4" />
      </button>
    </main>
  );
};

export default OrderConfirmation;
