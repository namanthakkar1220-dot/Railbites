import { useMemo, useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Store, UserPlus, Trash2, UtensilsCrossed, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/supabaseClient';
import { toast } from 'sonner';
import { restaurants as mockRestaurants, menuItems as mockMenuItems } from '@/data/mockData';

interface PassengerOrder {
  id: string; // local temporary id
  name: string;
  coach: string;
  seat: string;
  foodItemId: string;
  quantity: number;
}

const MAX_PASSENGERS = 20;

type PnrLike = {
  pnr?: string;
  route?: any[];
};

function safeParseJSON<T>(raw: string | null): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function normalizeStopName(stop: any): string {
  return String(stop?.station || stop?.name || stop?.code || '').toLowerCase().trim();
}

function normalizeStopCode(stop: any): string {
  return String(stop?.code || '').toLowerCase().trim();
}

function matchesDeliveryStation(deliveryStation: string, stop: any) {
  const d = String(deliveryStation || '').toLowerCase();
  const sName = normalizeStopName(stop);
  const sCode = normalizeStopCode(stop);
  if (!d) return false;

  const firstWord = sName ? sName.split(' ')[0] : '';
  const nameMatch = sName && (d === sName || d.includes(sName) || sName.includes(d) || (firstWord && d.includes(firstWord)));
  const codeMatch = sCode && (d === sCode || d.includes(sCode));
  return nameMatch || codeMatch;
}

export default function GroupOrder() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const restaurantIdFromUrl = searchParams.get('restaurant');
  const [selectedRestaurantId, setSelectedRestaurantId] = useState<string | null>(restaurantIdFromUrl);

  const [restaurant, setRestaurant] = useState<any>(null);
  const [menuItems, setMenuItems] = useState<any[]>([]);
  const [restaurants, setRestaurants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [pnrNumber, setPnrNumber] = useState('');

  const [passengers, setPassengers] = useState<PassengerOrder[]>([
    { id: '1', name: '', coach: '', seat: '', foodItemId: '', quantity: 1 }
  ]);

  useEffect(() => {
    // Attempt to pre-fill PNR if stored
    try {
      const storedSession = safeParseJSON<PnrLike>(sessionStorage.getItem('pnrDetails'));
      const storedLocal = safeParseJSON<PnrLike>(localStorage.getItem('currentPnrDetails'));
      const pnr = storedSession?.pnr || storedLocal?.pnr || '';
      if (pnr) setPnrNumber(pnr);
    } catch {}

    const fetchData = async () => {
      setLoading(true);
      // Load restaurants (Supabase → fallback mock)
      try {
        const { data: rList, error } = await supabase.from('restaurants').select('*').limit(50);
        if (rList && rList.length > 0 && !error) {
          setRestaurants(rList.map(r => ({
            id: String(r.id),
            name: r.name,
            rating: r.rating || 4.0,
            deliveryStation: r.delivery_station,
            deliveryTime: r.delivery_time || '45 mins',
            cuisine: r.cuisine || 'Various',
            isVeg: r.is_veg,
            image: r.image,
            priceRange: r.price_range || r.priceRange || '$$'
          })));
        } else {
          setRestaurants(mockRestaurants);
        }
      } catch {
        setRestaurants(mockRestaurants);
      }

      // If a restaurant is selected, load that restaurant + its menu items
      const activeRestaurantId = selectedRestaurantId;
      if (activeRestaurantId) {
        try {
          const { data: rData, error: rError } = await supabase
            .from('restaurants')
            .select('*')
            .eq('id', activeRestaurantId)
            .single();
          if (rData && !rError) {
            setRestaurant({
              id: String(rData.id),
              name: rData.name,
              cuisine: rData.cuisine || 'Various',
              deliveryStation: rData.delivery_station,
              isVeg: rData.is_veg,
              image: rData.image
            });
          } else {
            const fallbackR = mockRestaurants.find(r => r.id === activeRestaurantId);
            setRestaurant(fallbackR || null);
          }

          const { data: mData, error: mError } = await supabase
            .from('menu_items')
            .select('*')
            .eq('restaurant_id', activeRestaurantId);
          if (mData && mData.length > 0 && !mError) {
            setMenuItems(mData.map(item => ({
              id: String(item.id),
              name: item.name,
              price: item.price,
              category: item.category,
              isVeg: item.is_veg,
              image: item.image
            })));
          } else {
            setMenuItems(mockMenuItems.filter(m => m.restaurantId === activeRestaurantId));
          }
        } catch {
          const fallbackR = mockRestaurants.find(r => r.id === activeRestaurantId);
          setRestaurant(fallbackR || null);
          setMenuItems(mockMenuItems.filter(m => m.restaurantId === activeRestaurantId));
        }
      } else {
        setRestaurant(null);
        setMenuItems([]);
      }
      setLoading(false);
    };
    fetchData();
  }, [selectedRestaurantId]);

  useEffect(() => {
    // keep state in sync when user lands with a restaurant param
    setSelectedRestaurantId(restaurantIdFromUrl);
  }, [restaurantIdFromUrl]);

  const pnrDetails = useMemo<PnrLike | null>(() => {
    const storedSession = safeParseJSON<PnrLike>(sessionStorage.getItem('pnrDetails'));
    const storedLocal = safeParseJSON<PnrLike>(localStorage.getItem('currentPnrDetails'));
    return storedSession || storedLocal;
  }, []);

  const routeStops = useMemo(() => {
    const r = pnrDetails?.route;
    return Array.isArray(r) ? r : [];
  }, [pnrDetails]);

  const restaurantsOnRoute = useMemo(() => {
    if (!routeStops.length) return restaurants;
    return restaurants.filter(r => routeStops.some(stop => matchesDeliveryStation(r.deliveryStation, stop)));
  }, [restaurants, routeStops]);

  const addPassenger = () => {
    if (passengers.length >= MAX_PASSENGERS) {
      toast.error(`Maximum ${MAX_PASSENGERS} passengers allowed per order.`);
      return;
    }
    setPassengers([...passengers, { 
      id: Math.random().toString(36).substring(7), 
      name: '', coach: '', seat: '', foodItemId: '', quantity: 1 
    }]);
  };

  const removePassenger = (id: string) => {
    if (passengers.length === 1) {
      toast.error("You must have at least one passenger.");
      return;
    }
    setPassengers(passengers.filter(p => p.id !== id));
  };

  const updatePassenger = (id: string, field: keyof PassengerOrder, value: any) => {
    setPassengers(passengers.map(p => p.id === id ? { ...p, [field]: value } : p));
  };

  const calculateTotals = () => {
    let totalItems = 0;
    let totalPrice = 0;
    passengers.forEach(p => {
      if (p.foodItemId) {
        totalItems += p.quantity;
        const item = menuItems.find(m => m.id === p.foodItemId);
        if (item) {
          totalPrice += item.price * p.quantity;
        }
      }
    });
    return { totalItems, totalPrice };
  };

  const { totalItems, totalPrice } = calculateTotals();

  const handleCreateOrder = async () => {
    // Validation
    const invalidPassenger = passengers.find(p => !p.seat.trim() || !p.foodItemId);
    if (invalidPassenger) {
      toast.error("Please fill in Seat Number and select a Food Item for all passengers.");
      return;
    }

    if (!selectedRestaurantId) {
       toast.error("Please select a restaurant.");
       return;
    }

    setSubmitting(true);
    
    try {
      // Prepare uniform items for the Checkout and Backend flows
      const groupItems = passengers.map(p => {
        const item = menuItems.find(m => m.id === p.foodItemId);
        return {
          id: p.id,
          name: `${item ? item.name : 'Unknown'} (Seat ${p.seat})`,
          price: item ? item.price : 0,
          quantity: p.quantity,
          restaurant: restaurant?.name || 'Vendor',
          restaurant_id: selectedRestaurantId,
          passengerName: p.name,
          coach: p.coach
        };
      });

      sessionStorage.setItem('pendingGroupItems', JSON.stringify(groupItems));
      sessionStorage.setItem('isGroupOrder', 'true');
      toast.success("Proceeding to Group Checkout...");
      
      setTimeout(() => {
         navigate('/checkout');
      }, 500);

    } catch (error: any) {
      console.error("Order error:", error);
      toast.error("Failed to proceed.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto py-16 text-center text-muted-foreground">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
        Loading Group Ordering Menu...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/20 pb-32">
       <div className="bg-card border-b sticky top-16 z-40 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-2 transition-colors">
            <ArrowLeft className="h-4 w-4" /> Back to Menu
          </button>
          
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold">Group Passenger Order</h1>
            <div className="bg-primary/10 p-2 rounded-lg">
              <UtensilsCrossed className="h-5 w-5 text-primary" />
            </div>
          </div>
          <p className="text-muted-foreground text-sm mt-1">
            {restaurant?.name ? `Ordering from ${restaurant.name}` : 'Select a restaurant to start group ordering'}
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 mt-8 max-w-3xl">
        {/* Restaurant selector (PNR filtered) */}
        <div className="mb-6 bg-card rounded-xl border shadow-sm p-4">
          <div className="flex items-center gap-2 mb-2">
            <Store className="h-4 w-4 text-primary" />
            <h2 className="font-semibold">Choose Restaurant</h2>
            {pnrNumber && (
              <span className="ml-auto text-xs text-muted-foreground">
                PNR: <span className="font-medium text-foreground">{pnrNumber}</span>
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground mb-3">
            {routeStops.length
              ? 'Showing restaurants available on your route.'
              : 'Enter PNR on home to filter restaurants by your route.'}
          </p>
          <select
            value={selectedRestaurantId || ''}
            onChange={(e) => {
              const id = e.target.value || null;
              setSelectedRestaurantId(id);
              // keep URL in sync for refresh/share
              if (id) navigate(`/group-order?restaurant=${id}`, { replace: true });
            }}
            className="w-full px-3 py-2.5 rounded-lg border focus:ring-2 focus:ring-primary bg-background outline-none text-sm font-medium"
          >
            <option value="" disabled>
              -- Select Restaurant --
            </option>
            {restaurantsOnRoute.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name} • {r.deliveryStation}
              </option>
            ))}
          </select>
          {selectedRestaurantId && menuItems.length === 0 && (
            <p className="text-xs text-destructive mt-2">
              No menu found for this restaurant yet. Please try another restaurant.
            </p>
          )}
        </div>

        <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-bold">Passenger Details</h2>
            <span className="text-sm font-medium text-muted-foreground bg-muted px-3 py-1 rounded-full">
               {passengers.length}/{MAX_PASSENGERS} Allowed
            </span>
        </div>

        <div className="space-y-6">
          <AnimatePresence>
            {passengers.map((passenger, index) => (
              <motion.div
                key={passenger.id}
                initial={{ opacity: 0, height: 0, scale: 0.95 }}
                animate={{ opacity: 1, height: 'auto', scale: 1 }}
                exit={{ opacity: 0, height: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="bg-card rounded-xl border shadow-sm overflow-hidden"
              >
                <div className="bg-muted/50 px-4 py-3 border-b flex items-center justify-between">
                  <h3 className="font-semibold flex items-center gap-2">
                    <span className="bg-primary text-primary-foreground w-6 h-6 flex items-center justify-center rounded-full text-xs font-bold">
                      {index + 1}
                    </span>
                    Passenger {index + 1}
                  </h3>
                  {passengers.length > 1 && (
                    <button 
                      onClick={() => removePassenger(passenger.id)}
                      className="text-destructive/70 hover:text-destructive hover:bg-destructive/10 p-1.5 rounded-md transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
                
                <div className="p-4 flex flex-col gap-4">
                  
                  {/* Name Input */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Passenger Name (Optional)</label>
                    <input
                      type="text"
                      placeholder="e.g. Ramesh Kumar"
                      value={passenger.name}
                      onChange={e => updatePassenger(passenger.id, 'name', e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Coach & Seat */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Coach (Optional)</label>
                      <input
                        type="text"
                        placeholder="e.g. B1"
                        value={passenger.coach}
                        onChange={e => updatePassenger(passenger.id, 'coach', e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all text-sm"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Seat No. <span className="text-destructive">*</span></label>
                      <input
                        type="text"
                        placeholder="e.g. 42"
                        value={passenger.seat}
                        onChange={e => updatePassenger(passenger.id, 'seat', e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-destructive/30 focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all text-sm"
                      />
                    </div>
                  </div>

                  {/* Food Selection */}
                  <div className="space-y-1.5 mt-2">
                     <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Select Food <span className="text-destructive">*</span></label>
                     <div className="flex flex-col sm:flex-row gap-2">
                       <select
                         value={passenger.foodItemId}
                         onChange={e => updatePassenger(passenger.id, 'foodItemId', e.target.value)}
                         className="flex-1 px-3 py-2.5 rounded-lg border focus:ring-2 focus:ring-primary bg-background outline-none text-sm font-medium"
                       >
                         <option value="" disabled>
                           {selectedRestaurantId ? '-- Select a Menu Item --' : '-- Select Restaurant First --'}
                         </option>
                         {menuItems.map(item => (
                           <option key={item.id} value={item.id}>
                             {item.isVeg ? '🟩' : '🟥'} {item.name} - ₹{item.price}
                           </option>
                         ))}
                       </select>
                       
                       <select
                         value={passenger.quantity}
                         onChange={e => updatePassenger(passenger.id, 'quantity', parseInt(e.target.value))}
                         className="w-full sm:w-24 px-2 py-2.5 rounded-lg border focus:ring-2 focus:ring-primary bg-background outline-none text-sm text-center"
                       >
                         {[1,2,3,4,5,6,7,8,9,10].map(num => (
                           <option key={num} value={num}>Qty: {num}</option>
                         ))}
                       </select>
                     </div>
                  </div>

                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          
          {passengers.length < MAX_PASSENGERS && (
            <button
              onClick={addPassenger}
              className="w-full py-4 border-2 border-dashed border-primary/40 rounded-xl text-primary font-semibold hover:bg-primary/5 transition-colors flex items-center justify-center gap-2"
            >
              <UserPlus className="h-5 w-5" />
              + Add Passenger
            </button>
          )}

        </div>
      </div>

      {/* Floating Checkout Footer */}
      <div className="fixed bottom-0 left-0 right-0 bg-card border-t shadow-[0_-10px_30px_rgba(0,0,0,0.05)] z-50 p-4 pb-safe">
        <div className="container mx-auto max-w-3xl flex items-center justify-between gap-4">
          <div>
            <p className="text-sm text-muted-foreground font-medium">Group Total • {passengers.length} pax</p>
            <p className="text-2xl font-bold flex items-baseline gap-2">
              ₹{totalPrice} 
              <span className="text-sm font-medium text-muted-foreground">({totalItems} items)</span>
            </p>
          </div>
          
          <button
            onClick={handleCreateOrder}
            disabled={submitting || totalItems === 0 || !passengers.every(p => p.seat && p.foodItemId)}
            className="gradient-primary text-primary-foreground px-8 py-3.5 rounded-full font-bold shadow-md hover:shadow-lg transition-all disabled:opacity-50 flex items-center gap-2"
          >
            {submitting ? (
               <div className="h-5 w-5 border-2 border-primary-foreground border-t-transparent animate-spin rounded-full" />
            ) : (
               <CheckCircle2 className="h-5 w-5" />
            )}
            {submitting ? 'Placing Order...' : 'Confirm Order'}
          </button>
        </div>
      </div>
    </div>
  );
}
