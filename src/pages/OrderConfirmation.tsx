import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Receipt, MapPin, Clock, ArrowRight, Download, MessageSquare, Mail, Navigation, AlertCircle, DollarSign } from 'lucide-react';
import { motion } from 'framer-motion';
import { generateInvoicePDF } from '@/utils/generateInvoice';
import { toast } from 'sonner';

interface OrderDetails {
  orderId: string;
  items: { name: string; quantity: number; price: number }[];
  subtotal: number;
  discount?: number;
  delivery: number;
  tax: number;
  total: number;
  cashback?: number;
  paymentMethod: string;
  appliedOffer?: { title: string; code: string } | null;
  passenger: { name: string; phone: string; coach: string; seat: string };
  placedAt: string;
  isGroupOrder?: boolean;
  passengerCount?: number;
}

const OrderConfirmation = () => {
  const navigate = useNavigate();
  const [order, setOrder] = useState<OrderDetails | null>(null);
  const [smsSent, setSmsSent] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  useEffect(() => {
    const data = sessionStorage.getItem('lastOrder');
    if (!data) {
      navigate('/');
      return;
    }
    setOrder(JSON.parse(data));
  }, [navigate]);

  const sendSMSConfirmation = async () => {
    if (!order || smsSent) return;
    
    try {
      const response = await fetch('/api/send-sms', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          to: order.passenger.phone,
          message: `Your Railbites order has been successfully placed. Your food will be delivered to Coach ${order.passenger.coach}, Seat ${order.passenger.seat} at your selected station. Order ID: ${order.orderId}. Thank you for ordering with Railbites.`
        })
      });
      
      if (response.ok) {
        setSmsSent(true);
        toast.success('SMS confirmation sent successfully!');
      } else {
        throw new Error('Failed to send SMS');
      }
    } catch (error) {
      console.error('SMS error:', error);
      toast.error('Failed to send SMS confirmation');
    }
  };

  const sendEmailConfirmation = async () => {
    if (!order || emailSent) return;
    
    try {
      const response = await fetch('/api/send-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          to: order.passenger.email || 'customer@railbites.com',
          order: order
        })
      });
      
      if (response.ok) {
        setEmailSent(true);
        toast.success('Email confirmation sent successfully!');
      } else {
        throw new Error('Failed to send email');
      }
    } catch (error) {
      console.error('Email error:', error);
      toast.error('Failed to send email confirmation');
    }
  };

  const downloadInvoice = () => {
    if (!order) return;
    toast.success("Downloading Invoice PDF...");
    try {
      generateInvoicePDF(order);
    } catch (e) {
      toast.error("Failed to generate PDF");
      console.error(e);
    }
  };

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
          {(order.discount ?? 0) > 0 && (
            <div className="flex justify-between text-success">
              <span>Discount ({order.appliedOffer?.code})</span><span>-₹{order.discount}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-muted-foreground">Delivery</span><span>{order.delivery === 0 ? 'FREE' : `₹${order.delivery}`}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">GST</span><span>₹{order.tax}</span>
          </div>
          <div className="flex justify-between font-bold text-base border-t pt-2 mt-2">
            <span>Total Paid</span><span>₹{order.total}</span>
          </div>
          {(order.cashback ?? 0) > 0 && (
            <div className="flex justify-between text-success text-sm pt-1">
              <span>🎉 Cashback Credited</span><span>₹{order.cashback}</span>
            </div>
          )}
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
          {order.isGroupOrder ? (
            <div className="p-3 bg-purple-50 text-purple-800 rounded-lg">
              <span className="font-semibold block mb-1">Group Order ({order.passengerCount} Passengers)</span>
              Details are attached to your PNR. Please remain at your respective seats.
            </div>
          ) : (
            <>
              <div className="flex justify-between"><span className="text-muted-foreground">Passenger</span><span>{order.passenger?.name || 'Guest'}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Phone</span><span>{order.passenger?.phone || 'N/A'}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Coach / Seat</span><span>{order.passenger?.coach || 'N/A'} / {order.passenger?.seat || 'N/A'}</span></div>
            </>
          )}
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

      <div className="flex gap-3 mb-4">
        <button
          onClick={sendSMSConfirmation}
          disabled={smsSent}
          className={`flex-1 py-3 rounded-lg font-semibold transition-colors flex items-center justify-center gap-2 ${
            smsSent 
              ? 'bg-green-100 text-green-700 border border-green-200' 
              : 'border border-blue-500 text-blue-600 hover:bg-blue-50'
          }`}
        >
          <MessageSquare className="h-4 w-4" />
          {smsSent ? 'SMS Sent' : 'Send SMS'}
        </button>
        <button
          onClick={sendEmailConfirmation}
          disabled={emailSent}
          className={`flex-1 py-3 rounded-lg font-semibold transition-colors flex items-center justify-center gap-2 ${
            emailSent 
              ? 'bg-green-100 text-green-700 border border-green-200' 
              : 'border border-purple-500 text-purple-600 hover:bg-purple-50'
          }`}
        >
          <Mail className="h-4 w-4" />
          {emailSent ? 'Email Sent' : 'Send Email'}
        </button>
      </div>

      <div className="space-y-3">
        {/* Primary Actions */}
        <div className="flex gap-3">
          <button
            onClick={() => navigate('/track')}
            className="flex-1 gradient-primary text-primary-foreground py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
          >
            Track Your Order <ArrowRight className="h-4 w-4" />
          </button>
          <button
            onClick={() => {
              toast.success("Opening Live GPS Tracking...");
              setTimeout(() => navigate("/live-tracking"), 1000);
            }}
            className="flex-1 bg-blue-500 text-white py-3 rounded-lg font-semibold hover:bg-blue-600 transition-colors flex items-center justify-center gap-2"
          >
            <Navigation className="h-4 w-4" /> Live GPS
          </button>
        </div>

        {/* Secondary Actions */}
        <div className="flex gap-3">
          <button
            onClick={downloadInvoice}
            className="flex-1 border border-primary text-primary py-3 rounded-lg font-semibold hover:bg-primary/10 transition-colors flex items-center justify-center gap-2"
          >
            <Download className="h-4 w-4" /> Download Invoice
          </button>
        </div>

        {/* Support Actions */}
        <div className="flex gap-3 pt-3 border-t">
          <button
            onClick={() => {
              toast.info("Opening Order Issues...");
              setTimeout(() => navigate("/order-issues"), 1000);
            }}
            className="flex-1 bg-orange-500 text-white py-2 rounded-lg font-semibold hover:bg-orange-600 transition-colors flex items-center justify-center gap-2"
          >
            <AlertCircle className="h-4 w-4" /> Report Issues
          </button>
          <button
            onClick={() => {
              toast.info("Opening Refund System...");
              setTimeout(() => navigate("/refunds"), 1000);
            }}
            className="flex-1 bg-green-500 text-white py-2 rounded-lg font-semibold hover:bg-green-600 transition-colors flex items-center justify-center gap-2"
          >
            <DollarSign className="h-4 w-4" /> Request Refund
          </button>
        </div>
      </div>
    </main>
  );
};

export default OrderConfirmation;
