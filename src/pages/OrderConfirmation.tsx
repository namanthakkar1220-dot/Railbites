import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Receipt, MapPin, Clock, ArrowRight, Download } from 'lucide-react';
import { motion } from 'framer-motion';
import jsPDF from 'jspdf';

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

  const downloadInvoice = () => {
    if (!order) return;
    const doc = new jsPDF();
    const w = doc.internal.pageSize.getWidth();
    let y = 20;

    doc.setFillColor(255, 107, 53);
    doc.rect(0, 0, w, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.setFont('helvetica', 'bold');
    doc.text('RailBite Invoice', w / 2, 18, { align: 'center' });
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.text(`Order #${order.orderId}`, w / 2, 28, { align: 'center' });
    doc.text(`Placed: ${order.placedAt}`, w / 2, 35, { align: 'center' });

    y = 52;
    doc.setTextColor(50, 50, 50);
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.text('Delivery Details', 14, y);
    y += 8;
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    const details = [
      ['Passenger', order.passenger.name],
      ['Phone', order.passenger.phone],
      ['Coach / Seat', `${order.passenger.coach} / ${order.passenger.seat}`],
      ['Payment', order.paymentMethod],
    ];
    details.forEach(([label, value]) => {
      doc.setTextColor(120, 120, 120);
      doc.text(label, 14, y);
      doc.setTextColor(50, 50, 50);
      doc.text(value, 80, y);
      y += 6;
    });

    y += 6;
    doc.setTextColor(50, 50, 50);
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.text('Order Items', 14, y);
    y += 8;

    // Table header
    doc.setFillColor(245, 245, 245);
    doc.rect(14, y - 5, w - 28, 8, 'F');
    doc.setFontSize(9);
    doc.setTextColor(100, 100, 100);
    doc.text('Item', 16, y);
    doc.text('Qty', 130, y, { align: 'center' });
    doc.text('Amount', w - 16, y, { align: 'right' });
    y += 8;

    doc.setTextColor(50, 50, 50);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    order.items.forEach((item) => {
      doc.text(item.name, 16, y);
      doc.text(String(item.quantity), 130, y, { align: 'center' });
      doc.text(`₹${item.price * item.quantity}`, w - 16, y, { align: 'right' });
      y += 7;
    });

    y += 4;
    doc.setDrawColor(220, 220, 220);
    doc.line(14, y, w - 14, y);
    y += 8;

    const totals = [
      ['Subtotal', `₹${order.subtotal}`],
      ['Delivery', order.delivery === 0 ? 'FREE' : `₹${order.delivery}`],
      ['GST', `₹${order.tax}`],
    ];
    doc.setFontSize(10);
    totals.forEach(([label, value]) => {
      doc.setTextColor(120, 120, 120);
      doc.text(label, 14, y);
      doc.setTextColor(50, 50, 50);
      doc.text(value, w - 16, y, { align: 'right' });
      y += 7;
    });

    y += 2;
    doc.line(14, y, w - 14, y);
    y += 8;
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(255, 107, 53);
    doc.text('Total Paid', 14, y);
    doc.text(`₹${order.total}`, w - 16, y, { align: 'right' });

    y += 16;
    doc.setFontSize(9);
    doc.setTextColor(160, 160, 160);
    doc.setFont('helvetica', 'normal');
    doc.text('Thank you for ordering with RailBite!', w / 2, y, { align: 'center' });

    doc.save(`RailBite_Invoice_${order.orderId}.pdf`);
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

      <div className="flex gap-3">
        <button
          onClick={downloadInvoice}
          className="flex-1 border border-primary text-primary py-3 rounded-lg font-semibold hover:bg-primary/10 transition-colors flex items-center justify-center gap-2"
        >
          <Download className="h-4 w-4" /> Download Invoice
        </button>
        <button
          onClick={() => navigate('/track')}
          className="flex-1 gradient-primary text-primary-foreground py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
        >
          Track Your Order <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </main>
  );
};

export default OrderConfirmation;
