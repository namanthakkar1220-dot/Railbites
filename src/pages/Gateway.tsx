import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Lock, CreditCard, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

const Gateway = () => {
  const navigate = useNavigate();
  const [status, setStatus] = useState<'processing' | 'success' | 'failed'>('processing');
  const [progress, setProgress] = useState(0);

  const orderDataStr = sessionStorage.getItem('pendingOrderData');
  const orderData = orderDataStr ? JSON.parse(orderDataStr) : null;

  useEffect(() => {
    if (!orderData) {
      navigate('/cart');
      return;
    }

    // Simulate payment processing flow
    const interval = setInterval(() => {
      setProgress(p => {
        if (p >= 100) {
          clearInterval(interval);
          return 100;
        }
        return p + 2;
      });
    }, 50);

    const processBackendOrder = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            pnr_number: orderData.pnr,
            train_number: orderData.trainNumber,
            train_name: orderData.trainName || 'Train Express',
            delivery_station: orderData.deliveryStation,
            restaurant_id: orderData.restaurant_id,
            restaurant_name: orderData.items[0]?.restaurant || 'Train Eats Vendor',
            total_amount: orderData.total,
            tax_amount: orderData.tax || 0,
            discount_amount: orderData.discount || 0,
            delivery_charge: orderData.delivery || 0,
            expected_arrival: orderData.expectedArrival,
            payment_method: orderData.paymentMethod,
            items: [
              ...orderData.items,
              { _meta: true, expectedArrival: orderData.expectedArrival }
            ],
            user_phone: orderData.passenger.phone,
            user_email: orderData.passenger.email,
            passenger: orderData.passenger,
            order_id_client: orderData.orderId
          })
        });
        
        const data = await response.json();
        setStatus('success');
        
        // Save the confirmed backend order and navigate
        setTimeout(() => {
          sessionStorage.setItem('lastOrder', JSON.stringify(data.order || orderData));
          
          const existingPnrStr = localStorage.getItem('currentPnrDetails');
          if (existingPnrStr) {
             sessionStorage.setItem('pnrDetails', existingPnrStr);
          } else {
             sessionStorage.setItem('pnrDetails', JSON.stringify({
               pnr: orderData.pnr,
               trainNumber: orderData.trainNumber,
               trainName: 'Train Name Placeholder',
               route: [{ station: orderData.deliveryStation, code: 'STN', arrival: '--', departure: '--', day: 1, distance: 0 }]
             }));
          }

          sessionStorage.removeItem('pendingOrderData');
          navigate('/track'); // Re-route to Real-Time Tracker!
        }, 1500);

      } catch (err) {
        setStatus('failed');
      }
    };

    const timeout = setTimeout(() => {
      processBackendOrder();
    }, 2500);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [navigate]);

  if (!orderData) return null;

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-sans relative overflow-hidden">
      {/* Background patterns simulating generic secure portal */}
      <div className="absolute top-0 left-0 w-full h-2 bg-blue-600 shadow-sm" />
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-blue-100/50 blur-3xl pointer-events-none" />
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md overflow-hidden relative z-10"
      >
        <div className="bg-slate-900 text-white p-6 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Lock className="h-5 w-5 text-blue-400" />
            <span className="font-semibold text-lg tracking-tight">SecurePay Gateway</span>
          </div>
          <div className="text-right">
            <div className="text-xs text-slate-400">Total Amount</div>
            <div className="font-bold text-xl">₹{orderData.total}</div>
          </div>
        </div>

        <div className="p-8 text-center min-h-[300px] flex flex-col items-center justify-center">
          {status === 'processing' && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center"
            >
              <div className="relative mb-6">
                <div className="w-20 h-20 rounded-full border-4 border-slate-100 flex items-center justify-center">
                  <CreditCard className="h-8 w-8 text-slate-400" />
                </div>
                <svg className="absolute top-0 left-0 w-full h-full -rotate-90">
                  <circle
                    cx="40" cy="40" r="38"
                    fill="none"
                    stroke="#2563eb"
                    strokeWidth="4"
                    strokeDasharray={238}
                    strokeDashoffset={238 - (238 * progress) / 100}
                    className="transition-all duration-75"
                  />
                </svg>
              </div>
              <h2 className="text-xl font-bold text-slate-800 mb-2">Processing Payment</h2>
              <p className="text-sm text-slate-500 mb-6 max-w-[250px]">
                Please don't close this window or press the back button.
              </p>
              
              <div className="flex items-center justify-center gap-8 text-xs font-semibold text-slate-400">
                <div className="flex flex-col items-center gap-1">
                  <ShieldCheck className="h-6 w-6 text-green-500" />
                  256-bit SSL
                </div>
                <div className="flex flex-col items-center gap-1">
                  <Lock className="h-6 w-6 text-blue-500" />
                  PCI DSS
                </div>
              </div>
            </motion.div>
          )}

          {status === 'success' && (
            <motion.div 
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="flex flex-col items-center"
            >
              <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mb-6">
                <motion.svg 
                  className="w-12 h-12 text-green-600"
                  fill="none" 
                  viewBox="0 0 24 24" 
                  stroke="currentColor" 
                  strokeWidth={3}
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.5 }}
                >
                  <motion.path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </motion.svg>
              </div>
              <h2 className="text-2xl font-bold text-slate-800 mb-2">Payment Successful!</h2>
              <p className="text-sm text-slate-500">Redirecting you back to the merchant...</p>
              <Loader2 className="h-4 w-4 text-slate-400 animate-spin mt-6" />
            </motion.div>
          )}

          {status === 'failed' && (
            <motion.div 
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="flex flex-col items-center"
            >
              <div className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center mb-6">
                <motion.svg 
                  className="w-12 h-12 text-red-600"
                  fill="none" 
                  viewBox="0 0 24 24" 
                  stroke="currentColor" 
                  strokeWidth={3}
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.5 }}
                >
                  <motion.path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </motion.svg>
              </div>
              <h2 className="text-2xl font-bold text-slate-800 mb-2">Payment Failed</h2>
              <p className="text-sm text-slate-500 mb-6 text-center">
                We couldn't process your payment. The server might be unreachable or rejected the transaction.
              </p>
              <button 
                onClick={() => navigate('/payment')}
                className="px-6 py-2.5 bg-slate-900 text-white rounded-lg font-medium hover:bg-slate-800 transition-colors"
              >
                Go Back & Try Again
              </button>
            </motion.div>
          )}
        </div>

        <div className="bg-slate-50 border-t border-slate-100 p-4 text-center text-xs text-slate-400 font-medium">
          Powered by SecurePay Infrastructure
        </div>
      </motion.div>
    </div>
  );
};

export default Gateway;
