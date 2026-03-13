import { useState, useEffect } from 'react';
import { supabase } from '@/supabaseClient';
import { LayoutDashboard, Users, ShoppingBag, Store, Activity, Search, RefreshCw, XCircle, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

interface AdminOrder {
  id: string;
  pnr_number: string;
  train_number: string;
  delivery_station: string;
  restaurant_id: string;
  total_amount: number;
  order_status: string;
  user_phone: string;
  created_at: string;
}

const AdminDashboard = () => {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');

  const [stats, setStats] = useState({
    totalOrders: 0,
    activeOrders: 0,
    totalRevenue: 0,
    completedOrders: 0,
  });

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      // In a real app we would have an admin role and RLS policies, or admin APIs.
      // For this demo, assuming we can read all orders from supabase directly
      const { data: allOrders, error } = await supabase
        .from('food_orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      if (allOrders) {
        setOrders(allOrders);

        // Calculate statistics
        const total = allOrders.length;
        const active = allOrders.filter(o => !['DELIVERED', 'CANCELLED'].includes(o.order_status)).length;
        const completed = allOrders.filter(o => o.order_status === 'DELIVERED').length;
        const revenue = allOrders
          .filter(o => o.order_status === 'DELIVERED')
          .reduce((sum, order) => sum + (Number(order.total_amount) || 0), 0);

        setStats({
          totalOrders: total,
          activeOrders: active,
          completedOrders: completed,
          totalRevenue: revenue
        });
      }
    } catch (err: any) {
      console.error('Error fetching admin data:', err);
      toast.error('Failed to load admin data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      const response = await fetch(`http://localhost:5000/api/orders/${orderId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
           status: newStatus,
           vendor_id: 'Admin-Override'
        })
      });
      
      const data = await response.json();
      if (data.success) {
        toast.success(`Order manually marked as ${newStatus}`);
        fetchAdminData();
      } else {
          toast.error('Failed to update status');
      }
    } catch (err) {
      toast.error('Error updating status');
    }
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = 
      order.pnr_number.includes(searchTerm) || 
      order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.delivery_station.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = filterStatus === 'ALL' || order.order_status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PLACED': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'ACCEPTED': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'PREPARING': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'OUT_FOR_DELIVERY': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'DELIVERED': return 'bg-green-100 text-green-800 border-green-200';
      case 'CANCELLED': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="min-h-screen bg-muted/20 pb-12">
      <div className="bg-primary/90 text-primary-foreground pt-12 pb-24 px-4">
        <div className="container mx-auto max-w-7xl">
          <div className="flex justify-between items-end">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold font-display flex items-center gap-3">
                <LayoutDashboard className="h-8 w-8" />
                Platform Administration
              </h1>
              <p className="mt-2 text-primary-foreground/80">Monitor orders, restaurants, and system health.</p>
            </div>
            <button 
              onClick={fetchAdminData} 
              disabled={loading}
              className="bg-background/20 hover:bg-background/30 px-4 py-2 rounded-lg flex items-center gap-2 transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh Data
            </button>
          </div>
        </div>
      </div>

      <div className="container mx-auto max-w-7xl px-4 -mt-12 relative z-10">
        
        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-card glass shadow-sm rounded-xl p-6 border flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-1">Total Orders</p>
              <h3 className="text-2xl font-bold">{stats.totalOrders}</h3>
            </div>
            <div className="p-3 bg-blue-100 text-blue-600 rounded-lg">
              <ShoppingBag className="h-5 w-5" />
            </div>
          </div>
          
          <div className="bg-card glass shadow-sm rounded-xl p-6 border flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-1">Active Deliveries</p>
              <h3 className="text-2xl font-bold">{stats.activeOrders}</h3>
            </div>
            <div className="p-3 bg-orange-100 text-orange-600 rounded-lg">
              <Activity className="h-5 w-5" />
            </div>
          </div>

          <div className="bg-card glass shadow-sm rounded-xl p-6 border flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-1">Completed (Delivered)</p>
              <h3 className="text-2xl font-bold">{stats.completedOrders}</h3>
            </div>
            <div className="p-3 bg-green-100 text-green-600 rounded-lg">
              <CheckCircle className="h-5 w-5" />
            </div>
          </div>

          <div className="bg-card glass shadow-sm rounded-xl p-6 border flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-1">Total Revenue</p>
              <h3 className="text-2xl font-bold">₹{stats.totalRevenue.toLocaleString()}</h3>
            </div>
            <div className="p-3 bg-purple-100 text-purple-600 rounded-lg">
              <span className="font-bold text-lg">₹</span>
            </div>
          </div>
        </div>

        {/* Global Orders Table */}
        <div className="bg-card rounded-xl shadow-sm border overflow-hidden">
          <div className="p-6 border-b flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Store className="h-5 w-5 text-primary" />
              Global Order Monitoring
            </h2>
            
            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
              <div className="relative">
                <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input 
                  type="text" 
                  placeholder="Search PNR or Station..." 
                  className="pl-9 pr-4 py-2 rounded-lg border text-sm w-full sm:w-64 focus:outline-none focus:ring-2 focus:ring-primary/50"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <select 
                className="px-3 py-2 rounded-lg border text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="ALL">All Statuses</option>
                <option value="PLACED">Placed</option>
                <option value="ACCEPTED">Accepted</option>
                <option value="PREPARING">Preparing</option>
                <option value="OUT_FOR_DELIVERY">Out for Delivery</option>
                <option value="DELIVERED">Delivered</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-muted/50 text-muted-foreground text-xs uppercase tracking-wider">
                  <th className="p-4 font-medium">Order details</th>
                  <th className="p-4 font-medium">Customer</th>
                  <th className="p-4 font-medium">Logistics</th>
                  <th className="p-4 font-medium">Amount</th>
                  <th className="p-4 font-medium">Status</th>
                  <th className="p-4 font-medium text-right">Admin Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y text-sm">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-muted-foreground">Loading platform data...</td>
                  </tr>
                ) : filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-muted-foreground">No orders found matching criteria.</td>
                  </tr>
                ) : (
                  filteredOrders.map(order => (
                    <tr key={order.id} className="hover:bg-muted/20 transition-colors">
                      <td className="p-4">
                        <div className="font-medium text-primary">PNR: {order.pnr_number}</div>
                        <div className="text-xs text-muted-foreground font-mono mt-1">ID: {order.id.slice(0,8)}...</div>
                        <div className="text-xs text-muted-foreground mt-1">
                          {new Date(order.created_at).toLocaleString()}
                        </div>
                      </td>
                      <td className="p-4">
                        <div>{order.user_phone}</div>
                      </td>
                      <td className="p-4">
                        <div className="font-medium">{order.delivery_station}</div>
                        <div className="text-xs text-muted-foreground">Train: {order.train_number}</div>
                      </td>
                      <td className="p-4 font-medium">
                        ₹{order.total_amount}
                      </td>
                      <td className="p-4">
                        <span className={`px-2.5 py-1 text-xs font-bold rounded-full border ${getStatusBadge(order.order_status)}`}>
                          {order.order_status.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="p-4 text-right space-x-2">
                        {order.order_status !== 'DELIVERED' && order.order_status !== 'CANCELLED' && (
                          <>
                            <button 
                              onClick={() => updateOrderStatus(order.id, 'DELIVERED')}
                              className="text-xs px-2 py-1 bg-green-100 text-green-700 hover:bg-green-200 rounded transition-colors"
                              title="Force Mark Delivered"
                            >
                              Force Complete
                            </button>
                            <button 
                              onClick={() => updateOrderStatus(order.id, 'CANCELLED')}
                              className="text-xs px-2 py-1 bg-red-100 text-red-700 hover:bg-red-200 rounded transition-colors"
                              title="Cancel Order"
                            >
                              Cancel
                            </button>
                          </>
                        )}
                        {(order.order_status === 'DELIVERED' || order.order_status === 'CANCELLED') && (
                          <span className="text-xs text-muted-foreground italic">No actions available</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
};

export default AdminDashboard;
