import { useState, useEffect } from 'react';
import { supabase } from '@/supabaseClient';
import { ChefHat, MapPin, Receipt, CheckCircle, Clock, Truck, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';

interface TrackedOrder {
  id: string;
  pnr_number: string;
  train_number: string;
  delivery_station: string;
  total_amount: number;
  order_status: string;
  user_phone: string;
  vendor_id?: string;
  items: any[];
  created_at: string;
}

const VendorDashboard = () => {
  const [orders, setOrders] = useState<TrackedOrder[]>([]);
  const [loading, setLoading] = useState(true);
  
  // HARDCODED VENDOR STATION for the demo. Normally comes from Auth
  const vendorStation = 'Kanpur Central';

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await fetch(`http://localhost:5000/api/vendor/orders/${encodeURIComponent(vendorStation)}`);
      const data = await response.json();
      if (data.success) {
        setOrders(data.orders);
      }
    } catch (err) {
      toast.error('Failed to fetch orders from server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    // Optional polling for new orders every 10 secs
    const interval = setInterval(fetchOrders, 10000);
    return () => clearInterval(interval);
  }, []);

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      // Pick a random mock vendor name if accepting
      const vendorNames = ['Chef Sharma', 'Priya\'s Kitchen', 'Rail Tandoor', 'Station Bites', 'The Curry Express', 'Delhi Darbar', 'Taste of South'];
      const randomVendorName = vendorNames[Math.floor(Math.random() * vendorNames.length)];
      
      const payload: any = { status: newStatus };
      if (newStatus === 'ACCEPTED') {
          payload.vendor_id = randomVendorName;
      }

      const response = await fetch(`http://localhost:5000/api/orders/${orderId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      const data = await response.json();
      if (data.success) {
        toast.success(`Order ${newStatus.replace('_', ' ')}!`);
        fetchOrders();
      }
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PLACED': return 'bg-yellow-100 text-yellow-800';
      case 'ACCEPTED': return 'bg-blue-100 text-blue-800';
      case 'PREPARING': return 'bg-purple-100 text-purple-800';
      case 'OUT_FOR_DELIVERY': return 'bg-orange-100 text-orange-800';
      case 'DELIVERED': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <main className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 sm:mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
            <ChefHat className="h-6 w-6 sm:h-8 sm:w-8 text-primary" /> Vendor Terminal
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-1">Current Operating Station: <strong className="text-foreground">{vendorStation}</strong></p>
        </div>
        <button onClick={fetchOrders} className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2.5 bg-muted hover:bg-muted/80 rounded-lg text-sm font-medium transition-colors">
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Refresh Orders
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
        {orders.length === 0 && !loading && (
          <div className="col-span-full py-16 px-4 text-center text-muted-foreground bg-muted/20 border-2 border-dashed rounded-xl">
            <ChefHat className="h-12 w-12 mx-auto mb-3 opacity-20" />
            <p className="text-lg font-medium">No incoming orders at the moment.</p>
            <p className="text-sm mt-1">New orders for {vendorStation} will appear here.</p>
          </div>
        )}

        {orders.map(order => {
          const validItems = order.items?.filter((i: any) => !i._meta) || [];
          const meta = order.items?.find((i: any) => i._meta) || {};
          const expectedArrival = meta.expectedArrival || null;
          
          return (
          <div key={order.id} className="bg-card rounded-xl border p-4 sm:p-5 flex flex-col justify-between hover:shadow-lg transition-all duration-200">
            <div>
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2 mb-4">
                <span className={`self-start px-2.5 py-1 text-xs font-bold rounded-md uppercase tracking-wide ${getStatusColor(order.order_status)}`}>
                  {order.order_status.replace(/_/g, ' ')}
                </span>
                <span className="text-xs font-medium text-muted-foreground bg-muted/50 px-2 py-1 rounded">
                  {new Date(order.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                </span>
              </div>
              
              {order.vendor_id && order.order_status !== 'PLACED' && (
                <div className="mb-4 text-sm font-medium text-blue-700 bg-blue-50 px-3 py-2 rounded-lg border border-blue-100 flex items-center gap-2">
                   <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                   Accepted by: {order.vendor_id}
                </div>
              )}

              <div className="space-y-1.5 mb-5 bg-muted/20 p-3 rounded-lg border border-border/50">
                <p className="font-bold flex items-center gap-2.5 text-foreground text-sm sm:text-base">
                  <Receipt className="h-4 w-4 text-primary" /> PNR: {order.pnr_number}
                </p>
                <p className="text-sm text-muted-foreground flex items-center gap-2.5">
                  <Clock className="h-4 w-4" /> Train: {order.train_number}
                </p>
                {expectedArrival && (
                  <p className="text-sm font-bold text-orange-600 flex items-center gap-2.5 bg-orange-50 border border-orange-200 px-2 py-1.5 rounded-md w-fit mt-1">
                    <Clock className="h-4 w-4" /> Train ETA: {expectedArrival}
                  </p>
                )}
                {order.user_phone && (
                  <p className="text-sm text-muted-foreground flex items-center gap-2.5 mt-1">
                    <span className="h-4 w-4 flex items-center justify-center text-[10px] font-bold border rounded-full">P</span> {order.user_phone}
                  </p>
                )}
              </div>

              <div className="bg-muted/30 rounded-lg p-3 sm:p-4 mb-5 border border-border/50">
                <h4 className="text-xs text-muted-foreground mb-3 font-bold uppercase tracking-wider flex items-center justify-between">
                  <span>Order Items</span>
                  <span className="bg-background px-2 py-0.5 rounded-full border">{validItems.length} items</span>
                </h4>
                <ul className="space-y-2.5 max-h-[150px] overflow-y-auto pr-1">
                  {validItems.map((item: any, idx: number) => (
                    <li key={idx} className="text-sm flex justify-between items-start gap-2">
                      <span className="font-medium text-foreground"><span className="text-muted-foreground mr-1">{item.quantity}x</span> {item.name}</span>
                    </li>
                  ))}
                </ul>
                <div className="border-t border-border mt-3 pt-3 text-sm sm:text-base font-bold flex justify-between items-center text-primary">
                  <span>Total Payable</span>
                  <span className="text-lg">₹{order.total_amount}</span>
                </div>
              </div>
            </div>

            <div className="pt-3 sm:pt-4 border-t border-border mt-auto">
              {order.order_status === 'PLACED' && (
                <div className="grid grid-cols-2 gap-2 sm:gap-3">
                  <button onClick={() => updateOrderStatus(order.id, 'ACCEPTED')} className="w-full py-2.5 sm:py-3 bg-primary text-primary-foreground rounded-lg font-bold text-sm hover:brightness-110 active:scale-95 transition-all shadow-sm">
                    Accept
                  </button>
                  <button onClick={() => {toast.error('Rejected Order')}} className="w-full py-2.5 sm:py-3 bg-destructive/10 text-destructive border border-destructive/20 rounded-lg font-bold text-sm hover:bg-destructive/20 active:scale-95 transition-all">
                    Reject
                  </button>
                </div>
              )}
              {order.order_status === 'ACCEPTED' && (
                <button onClick={() => updateOrderStatus(order.id, 'PREPARING')} className="w-full py-2.5 sm:py-3 bg-purple-600 text-white rounded-lg font-bold text-sm flex items-center justify-center gap-2 hover:bg-purple-700 active:scale-95 transition-all shadow-sm">
                   <ChefHat className="h-4 w-4" /> Start Preparing
                </button>
              )}
              {order.order_status === 'PREPARING' && (
                <button onClick={() => updateOrderStatus(order.id, 'OUT_FOR_DELIVERY')} className="w-full py-2.5 sm:py-3 bg-orange-600 text-white rounded-lg font-bold text-sm flex items-center justify-center gap-2 hover:bg-orange-700 active:scale-95 transition-all shadow-sm">
                   <Truck className="h-4 w-4" /> Hand to Delivery
                </button>
              )}
              {order.order_status === 'OUT_FOR_DELIVERY' && (
                <button onClick={() => updateOrderStatus(order.id, 'DELIVERED')} className="w-full py-2.5 sm:py-3 bg-green-600 text-white rounded-lg font-bold text-sm flex items-center justify-center gap-2 hover:bg-green-700 active:scale-95 transition-all shadow-sm">
                   <MapPin className="h-4 w-4" /> Mark Delivered
                </button>
              )}
              {order.order_status === 'DELIVERED' && (
                 <div className="w-full text-center py-2.5 sm:py-3 bg-green-50/50 border border-green-200 rounded-lg text-sm font-bold text-green-700 flex justify-center items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-green-500" /> Order Completed
                 </div>
              )}
            </div>
          </div>
          );
        })}
      </div>
    </main>
  );
};

export default VendorDashboard;
