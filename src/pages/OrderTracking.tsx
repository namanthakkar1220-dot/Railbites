import { CheckCircle2, Circle, Clock, ChefHat, Truck, MapPin } from 'lucide-react';
import { motion } from 'framer-motion';

const steps = [
  { label: 'Order Confirmed', icon: CheckCircle2, time: '12:30 PM', done: true },
  { label: 'Preparing Food', icon: ChefHat, time: '12:35 PM', done: true },
  { label: 'Out for Delivery', icon: Truck, time: '12:50 PM', done: false },
  { label: 'Delivered at Seat', icon: MapPin, time: 'ETA 1:05 PM', done: false },
];

const OrderTracking = () => (
  <main className="container mx-auto px-4 py-8">
    <h1 className="text-3xl font-bold mb-2">Track Your Order</h1>
    <p className="text-muted-foreground mb-8">Order #RB20260213001</p>

    <div className="max-w-xl mx-auto">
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

      <div className="bg-card rounded-xl border p-6 mt-6">
        <h3 className="font-bold mb-3">Delivery Details</h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between"><span className="text-muted-foreground">Train</span><span>Rajdhani Express (12951)</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Coach / Seat</span><span>S4 / 42</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Delivery Station</span><span>Nagpur Junction</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Expected Arrival</span><span>1:05 PM</span></div>
        </div>
      </div>
    </div>
  </main>
);

export default OrderTracking;
