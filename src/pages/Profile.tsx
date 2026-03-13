import { useState, useEffect } from 'react';
import { User, Train, Heart, Clock, Plus, Trash2, Star, MapPin, ChevronRight, Edit2, Save, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { restaurants } from '@/data/mockData';
import { supabase } from '@/supabaseClient';
import { toast } from 'sonner';

interface Passenger {
  id: string;
  name: string;
  age: string;
  gender: string;
  berth: string;
}

interface Order {
  id: string;
  date: string;
  train: string;
  station: string;
  items: string[];
  total: number;
  status: 'Delivered' | 'Cancelled' | 'In Progress';
}

const mockPassengers: Passenger[] = [
  { id: 'p1', name: 'Naman Thakkar', age: '20', gender: 'Male', berth: 'Lower' },
  { id: 'p2', name: 'Roshan Jadhav', age: '21', gender: 'Male', berth: 'Upper' },
  { id: 'p3', name: 'Aditya Patil', age: '22', gender: 'Male', berth: 'Upper' },
];

const mockOrders: Order[] = [
  { id: 'RB20260210001', date: '10 Feb 2026', train: 'Rajdhani Express (12951)', station: 'Nagpur Jn', items: ['Chicken Biryani', 'Masala Chai x2'], total: 340, status: 'Delivered' },
  { id: 'RB20260205003', date: '05 Feb 2026', train: 'Shatabdi Express (12002)', station: 'Agra Cantt', items: ['Veg Thali', 'Cold Coffee'], total: 260, status: 'Delivered' },
  { id: 'RB20260201007', date: '01 Feb 2026', train: 'Duronto Express (12213)', station: 'Bhopal Jn', items: ['Paneer Butter Masala', 'Butter Naan x3'], total: 355, status: 'Cancelled' },
];

const mockFavorites = [restaurants[0], restaurants[2], restaurants[4]];

const tabs = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'passengers', label: 'Passengers', icon: Train },
  { id: 'orders', label: 'Order History', icon: Clock },
  { id: 'favorites', label: 'Favorites', icon: Heart },
];

const Profile = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('profile');
  const [passengers, setPassengers] = useState<Passenger[]>(mockPassengers);
  const [showAddPassenger, setShowAddPassenger] = useState(false);
  const [newPassenger, setNewPassenger] = useState<Omit<Passenger, 'id'>>({ name: '', age: '', gender: 'Male', berth: 'Lower' });
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileData, setProfileData] = useState({ name: 'Naman Thakkar', phone: '9322143023', email: 'naman20@gmail.com' });
  const [favorites, setFavorites] = useState(mockFavorites);
  const [orders, setOrders] = useState<any[]>(mockOrders);
  const [loadingOrders, setLoadingOrders] = useState(false);

  useEffect(() => {
    if (activeTab === 'orders') {
      const fetchOrders = async () => {
        setLoadingOrders(true);
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { data, error } = await supabase
            .from('orders')
            .select(`
              *,
              order_items( quantity, name_at_time )
            `)
            .eq('user_id', user.id)
            .order('created_at', { ascending: false });

          if (data && data.length > 0) {
            setOrders(data.map(o => ({
              id: o.id.split('-')[0].toUpperCase(),
              date: new Date(o.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
              train: o.train_name || o.train_number || 'Train Route',
              station: o.station_code,
              items: o.order_items ? o.order_items.map((i: any) => `${i.name_at_time} x${i.quantity}`) : [],
              total: o.total_amount,
              status: o.status || 'Order Received'
            })));
          }
        }
        setLoadingOrders(false);
      };
      fetchOrders();
    }
  }, [activeTab]);

  const handleAddPassenger = () => {
    if (!newPassenger.name.trim() || !newPassenger.age.trim()) {
      toast.error('Please fill name and age');
      return;
    }
    setPassengers(prev => [...prev, { ...newPassenger, id: 'p' + Date.now() }]);
    setNewPassenger({ name: '', age: '', gender: 'Male', berth: 'Lower' });
    setShowAddPassenger(false);
    toast.success('Passenger added');
  };

  const removePassenger = (id: string) => {
    setPassengers(prev => prev.filter(p => p.id !== id));
    toast.success('Passenger removed');
  };

  const removeFavorite = (id: string) => {
    setFavorites(prev => prev.filter(r => r.id !== id));
    toast.success('Removed from favorites');
  };

  const statusColor = (status: string) => {
    if (status === 'Delivered') return 'bg-success/10 text-success';
    if (status === 'Cancelled') return 'bg-accent/10 text-accent';
    return 'bg-primary/10 text-primary';
  };

  return (
    <main className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">My Account</h1>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar Tabs */}
        <div className="lg:col-span-1">
          <div className="bg-card rounded-xl border p-2 flex lg:flex-col gap-1 overflow-x-auto">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 rounded-lg text-sm font-medium whitespace-nowrap transition-colors w-full text-left ${activeTab === tab.id ? 'gradient-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'}`}
              >
                <tab.icon className="h-4 w-4 shrink-0" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="lg:col-span-3">
          <AnimatePresence mode="wait">
            {/* Profile Tab */}
            {activeTab === 'profile' && (
              <motion.div key="profile" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="bg-card rounded-xl border p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold">Personal Information</h2>
                  <button
                    onClick={() => {
                      if (editingProfile) toast.success('Profile saved');
                      setEditingProfile(!editingProfile);
                    }}
                    className="flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                  >
                    {editingProfile ? <><Save className="h-4 w-4" /> Save</> : <><Edit2 className="h-4 w-4" /> Edit</>}
                  </button>
                </div>
                <div className="flex items-center gap-5 mb-8">
                  <div className="w-20 h-20 rounded-full gradient-primary flex items-center justify-center text-primary-foreground text-2xl font-bold">
                    {profileData.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold">{profileData.name}</h3>
                    <p className="text-sm text-muted-foreground">Member since Jan 2026</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-muted-foreground mb-1 block">Full Name</label>
                    <input
                      type="text"
                      value={profileData.name}
                      disabled={!editingProfile}
                      onChange={e => setProfileData({ ...profileData, name: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-lg bg-background border border-border focus:outline-none focus:ring-2 focus:ring-primary text-sm disabled:opacity-60"
                      maxLength={100}
                    />
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground mb-1 block">Phone</label>
                    <input
                      type="text"
                      value={profileData.phone}
                      disabled
                      className="w-full px-3 py-2.5 rounded-lg bg-background border border-border text-sm opacity-60"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-sm text-muted-foreground mb-1 block">Email</label>
                    <input
                      type="email"
                      value={profileData.email}
                      disabled={!editingProfile}
                      onChange={e => setProfileData({ ...profileData, email: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-lg bg-background border border-border focus:outline-none focus:ring-2 focus:ring-primary text-sm disabled:opacity-60"
                      maxLength={255}
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {/* Passengers Tab */}
            {activeTab === 'passengers' && (
              <motion.div key="passengers" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold">Saved Passengers</h2>
                  <button onClick={() => setShowAddPassenger(true)} className="flex items-center gap-1 gradient-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity">
                    <Plus className="h-4 w-4" /> Add
                  </button>
                </div>

                {/* Add passenger form */}
                <AnimatePresence>
                  {showAddPassenger && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                      <div className="bg-card rounded-xl border p-5">
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="font-semibold text-sm">New Passenger</h3>
                          <button onClick={() => setShowAddPassenger(false)} className="text-muted-foreground hover:text-foreground"><X className="h-4 w-4" /></button>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                          <input type="text" placeholder="Name" value={newPassenger.name} onChange={e => setNewPassenger({ ...newPassenger, name: e.target.value })} className="px-3 py-2 rounded-lg bg-background border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary" maxLength={100} />
                          <input type="text" placeholder="Age" value={newPassenger.age} onChange={e => setNewPassenger({ ...newPassenger, age: e.target.value.replace(/\D/g, '').slice(0, 3) })} className="px-3 py-2 rounded-lg bg-background border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
                          <select value={newPassenger.gender} onChange={e => setNewPassenger({ ...newPassenger, gender: e.target.value })} className="px-3 py-2 rounded-lg bg-background border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary">
                            <option>Male</option><option>Female</option><option>Other</option>
                          </select>
                          <select value={newPassenger.berth} onChange={e => setNewPassenger({ ...newPassenger, berth: e.target.value })} className="px-3 py-2 rounded-lg bg-background border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary">
                            <option>Lower</option><option>Middle</option><option>Upper</option><option>Side Lower</option><option>Side Upper</option>
                          </select>
                        </div>
                        <button onClick={handleAddPassenger} className="mt-3 gradient-primary text-primary-foreground px-5 py-2 rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity">
                          Save Passenger
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {passengers.map((p, i) => (
                  <motion.div key={p.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="bg-card rounded-xl border p-5 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-sm font-bold text-muted-foreground">
                        {p.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <h3 className="font-semibold text-sm">{p.name}</h3>
                        <p className="text-xs text-muted-foreground">{p.age} yrs • {p.gender} • {p.berth} Berth</p>
                      </div>
                    </div>
                    <button onClick={() => removePassenger(p.id)} className="text-muted-foreground hover:text-accent transition-colors p-2">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </motion.div>
                ))}
                {passengers.length === 0 && (
                  <div className="text-center py-12 text-muted-foreground">
                    <Train className="h-12 w-12 mx-auto mb-3 opacity-30" />
                    <p>No saved passengers yet</p>
                  </div>
                )}
              </motion.div>
            )}

            {/* Orders Tab */}
            {activeTab === 'orders' && (
              <motion.div key="orders" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-4">
                <h2 className="text-xl font-bold">Order History</h2>
                {loadingOrders ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
                    Loading your orders...
                  </div>
                ) : orders.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <Clock className="h-12 w-12 mx-auto mb-3 opacity-30" />
                    <p>No past orders found</p>
                  </div>
                ) : (
                  orders.map((order, i) => (
                    <motion.div key={order.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="bg-card rounded-xl border p-5">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <p className="text-xs text-muted-foreground">#{order.id}</p>
                          <h3 className="font-semibold text-sm mt-0.5">{order.train}</h3>
                        </div>
                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${statusColor(order.status)}`}>
                          {order.status}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground mb-3">
                        <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {order.date}</span>
                        <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {order.station}</span>
                      </div>
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <p className="text-sm text-muted-foreground">
                          {order.items.length > 0 ? order.items.join(', ') : 'No items listed'}
                        </p>
                        <p className="font-bold text-sm">₹{order.total}</p>
                      </div>
                      {order.status === 'Delivered' && (
                        <button onClick={() => navigate('/menu')} className="mt-4 w-full sm:w-auto text-sm text-primary font-medium flex items-center justify-center gap-1 hover:underline bg-primary/5 px-4 py-2 rounded-lg transition-colors">
                          Reorder from {order.station} <ChevronRight className="h-4 w-4" />
                        </button>
                      )}
                    </motion.div>
                  ))
                )}
              </motion.div>
            )}

            {/* Favorites Tab */}
            {activeTab === 'favorites' && (
              <motion.div key="favorites" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-4">
                <h2 className="text-xl font-bold">Favorite Restaurants</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {favorites.map((r, i) => (
                    <motion.div key={r.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="bg-card rounded-xl overflow-hidden border group">
                      <div className="relative h-36 overflow-hidden">
                        <img src={r.image} alt={r.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                        <button
                          onClick={() => removeFavorite(r.id)}
                          className="absolute top-2 right-2 bg-card/90 backdrop-blur-sm p-1.5 rounded-full hover:bg-accent hover:text-accent-foreground transition-colors"
                        >
                          <Heart className="h-4 w-4 fill-current text-accent" />
                        </button>
                      </div>
                      <div className="p-4 cursor-pointer" onClick={() => navigate('/menu')}>
                        <div className="flex items-center justify-between mb-1">
                          <h3 className="font-semibold text-sm">{r.name}</h3>
                          <span className="flex items-center gap-1 bg-success/10 text-success text-xs font-semibold px-2 py-0.5 rounded">
                            <Star className="h-3 w-3 fill-current" /> {r.rating}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground">{r.cuisine}</p>
                        <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1"><MapPin className="h-3 w-3" /> {r.deliveryStation}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
                {favorites.length === 0 && (
                  <div className="text-center py-12 text-muted-foreground">
                    <Heart className="h-12 w-12 mx-auto mb-3 opacity-30" />
                    <p>No favorite restaurants yet</p>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </main>
  );
};

export default Profile;