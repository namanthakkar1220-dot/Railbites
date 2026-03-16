import { useState, useMemo, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Star, MapPin, Clock, Search, Filter, Train, X, AlertTriangle, UtensilsCrossed } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/supabaseClient';
import { restaurants as mockRestaurants, menuItems } from '@/data/mockData'; // fallback
import { foodStations } from '@/data/foodStations';

type PnrDetails = {
  trainName: string;
  route: {
    station: string;
    code: string;
    arrival: string;
    departure: string;
  }[];
};

function parseStationTime(timeStr: string): Date | null {
  if (!timeStr || timeStr === '--') return null;
  const now = new Date();
  const [h, m] = timeStr.split(':').map(Number);
  if (isNaN(h) || isNaN(m)) return null;
  const t = new Date(now);
  t.setHours(h, m, 0, 0);
  if (t.getTime() < now.getTime() - 60 * 60 * 1000) t.setDate(t.getDate() + 1);
  return t;
}

function getNextStation(pnr: PnrDetails) {
  const now = new Date();
  for (const stop of pnr.route) {
    const t = parseStationTime(stop.arrival !== '--' ? stop.arrival : stop.departure);
    if (t && t.getTime() > now.getTime()) return { stop, time: t };
  }
  const fallback = pnr.route[Math.min(1, pnr.route.length - 1)];
  return { stop: fallback, time: new Date(now.getTime() + 25 * 60 * 1000) };
}

function formatCountdown(ms: number) {
  if (ms <= 0) return { h: '00', m: '00', s: '00' };
  const totalSec = Math.floor(ms / 1000);
  return {
    h: String(Math.floor(totalSec / 3600)).padStart(2, '0'),
    m: String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0'),
    s: String(totalSec % 60).padStart(2, '0'),
  };
}

const Restaurants = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const stationCode = searchParams.get('station');
  const stationName = searchParams.get('name');
  
  const [search, setSearch] = useState('');
  const [selectedCuisine, setSelectedCuisine] = useState('All');
  const [vegOnly, setVegOnly] = useState(false);
  const [remaining, setRemaining] = useState<number>(0);
  const [restaurants, setRestaurants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Scroll to top when page loads
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const fetchRestaurants = async () => {
    setLoading(true);
    try {
      // Always use mock data for now - Supabase restaurants table not set up
      console.log('Using mock restaurant data');
      setRestaurants(mockRestaurants);
      
      // Optional: Try Supabase if you want to set it up later
      /*
      let query = supabase.from('restaurants').select('*');
      if (stationCode) {
        query = query.eq('delivery_station', stationCode);
      }
      const { data: dbData, error } = await query;
      
      if (dbData && dbData.length > 0) {
        // Map database fields to component expectations
        setRestaurants(dbData.map(r => ({
          id: r.id,
          name: r.name,
          rating: r.rating || 4.0,
          deliveryStation: r.delivery_station,
          deliveryTime: r.delivery_time || "45 mins",
          cuisine: r.cuisine || "Various",
          image: r.image_url || 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400&h=300&fit=crop',
          isVeg: r.is_veg,
          priceRange: r.price_range || '₹100 - ₹400'
        })));
      } else {
        // Fallback to mock data
        setRestaurants(mockRestaurants);
      }
      */
      
    } catch (err) {
      console.warn('Using mock restaurant data:', err);
      setRestaurants(mockRestaurants);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRestaurants();
  }, [stationCode]);

  const pnrDetails = useMemo<PnrDetails | null>(() => {
    try {
      const stored = sessionStorage.getItem('pnrDetails');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  }, []);

  const nextStation = useMemo(() => pnrDetails ? getNextStation(pnrDetails) : null, [pnrDetails]);

  useEffect(() => {
    if (!nextStation) return;
    setRemaining(nextStation.time.getTime() - Date.now());
    const interval = setInterval(() => setRemaining(nextStation.time.getTime() - Date.now()), 1000);
    return () => clearInterval(interval);
  }, [nextStation]);

  const routeStations = useMemo(() => {
    if (!pnrDetails || !pnrDetails.route) return null;
    return pnrDetails.route.map(s => (s?.station || '').toLowerCase()).filter(Boolean);
  }, [pnrDetails]);

  const onRouteRestaurants = useMemo(() => {
    if (stationCode) {
      // If a specific station is picked from the timeline, filter specifically for it
      localStorage.setItem("deliveryStation", stationCode); // save for checkout
      
      // Strict filter for that specific string matching the deliveryStation text
      return restaurants.filter(r => {
        const dStation = r.deliveryStation.toLowerCase();
        let nameToMatch = stationName;
        if (!nameToMatch && stationCode && foodStations[stationCode]) {
            nameToMatch = foodStations[stationCode].name;
        }

        const sqName = nameToMatch ? nameToMatch.toLowerCase() : "";
        const sqCode = stationCode ? stationCode.toLowerCase() : "";
        const firstWord = sqName ? sqName.split(' ')[0] : "";
        
        const nameMatch = sqName && (dStation === sqName || dStation.includes(sqName) || sqName.includes(dStation) || (firstWord && dStation.includes(firstWord)));
        const codeMatch = sqCode && (dStation === sqCode || dStation.includes(sqCode));
        
        return nameMatch || codeMatch;
      });
    }
    
    if (!routeStations) return null;
    return restaurants.filter(r => {
      const dStation = r.deliveryStation.toLowerCase();
      return routeStations.some(station => {
        const firstWord = station.split(' ')[0];
        return dStation.includes(station) || station.includes(dStation) || (firstWord && dStation.includes(firstWord));
      });
    });
  }, [routeStations, stationCode, restaurants]);

  const sourceList = onRouteRestaurants ?? restaurants;

  const filtered = sourceList.filter(r => {
    const rMenuItems = menuItems.filter((m: any) => m.restaurantId === r.id);
    const matchMenu = rMenuItems.some((m: any) => m.name.toLowerCase().includes(search.toLowerCase()) || m.category.toLowerCase().includes(search.toLowerCase()));

    const matchSearch = r.name.toLowerCase().includes(search.toLowerCase()) || r.cuisine.toLowerCase().includes(search.toLowerCase()) || matchMenu;
    const matchCuisine = selectedCuisine === 'All' || r.cuisine.toLowerCase().includes(selectedCuisine.toLowerCase());
    return matchSearch && matchCuisine && (!vegOnly || r.isVeg);
  });

  const { h, m, s } = formatCountdown(remaining);
  const isUrgent = remaining > 0 && remaining < 10 * 60 * 1000;
  const arrived = remaining <= 0 && !!nextStation;

  return (
    <main className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-2">
        {stationCode ? `Restaurants at ${stationName || (foodStations[stationCode]?.name) || stationCode}` : 'Restaurants Near Your Route'}
      </h1>

      {stationCode && (
        <div className="mb-6 p-4 bg-primary/10 border-l-4 border-primary rounded-r-lg">
          <p className="font-medium text-foreground">Delivery Station Selected: {stationName || (foodStations[stationCode]?.name) || stationCode} ({stationCode})</p>
          <p className="text-sm text-muted-foreground mt-1">Browse and add items to your cart. Delivery will be scheduled for this station.</p>
        </div>
      )}

      {pnrDetails && nextStation && !stationCode ? (
        <>
          {/* Countdown banner */}
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className={`rounded-xl border p-4 mb-4 ${isUrgent ? 'border-destructive/40 bg-destructive/5' : 'border-primary/20 bg-primary/5'}`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <Train className={`h-4 w-4 shrink-0 ${isUrgent ? 'text-destructive' : 'text-primary'}`} />
                <div className="min-w-0">
                  <span className={`text-sm font-semibold ${isUrgent ? 'text-destructive' : 'text-primary'}`}>
                    {arrived ? '🚉 Train at station!' : `Next stop: ${nextStation.stop.station}`}
                  </span>
                  <span className="text-xs text-muted-foreground ml-2">{pnrDetails.trainName}</span>
                </div>
                {isUrgent && (
                  <span className="flex items-center gap-1 text-xs text-destructive font-medium animate-pulse ml-auto sm:ml-0">
                    <AlertTriangle className="h-3.5 w-3.5" /> Order now!
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 sm:ml-auto">
                {!arrived && (
                  <div className="flex gap-1.5">
                    {[{ val: h, label: 'h' }, { val: m, label: 'm' }, { val: s, label: 's' }].map(({ val, label }) => (
                      <div key={label} className="flex items-baseline gap-0.5">
                        <AnimatePresence mode="popLayout">
                          <motion.span
                            key={val}
                            initial={{ y: -6, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: 6, opacity: 0 }}
                            transition={{ duration: 0.15 }}
                            className={`text-lg font-bold tabular-nums ${isUrgent ? 'text-destructive' : 'text-primary'}`}
                          >
                            {val}
                          </motion.span>
                        </AnimatePresence>
                        <span className="text-[10px] text-muted-foreground">{label}</span>
                      </div>
                    ))}
                  </div>
                )}
                <button
                  onClick={() => { sessionStorage.removeItem('pnrDetails'); window.location.reload(); }}
                  className="text-muted-foreground hover:text-foreground ml-2"
                  title="Clear PNR filter"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </motion.div>
        </>
      ) : (
        <p className="text-muted-foreground mb-4 text-sm">
          <button onClick={() => navigate('/')} className="text-primary underline underline-offset-2">Enter your PNR</button> to see restaurants only on your route
        </p>
      )}


      <div className="flex flex-col md:flex-row gap-3 mb-8">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search restaurants or cuisines..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-card border border-border focus:outline-none focus:ring-2 focus:ring-primary text-sm"
          />
        </div>
        
        <select
          value={selectedCuisine}
          onChange={e => setSelectedCuisine(e.target.value)}
          className="px-4 py-2.5 rounded-lg bg-card border border-border focus:outline-none focus:ring-2 focus:ring-primary text-sm font-medium"
        >
          <option value="All">All Cuisines</option>
          <option value="North Indian">North Indian</option>
          <option value="South Indian">South Indian</option>
          <option value="Chinese">Chinese</option>
          <option value="Fast Food">Fast Food</option>
          <option value="Italian">Italian</option>
          <option value="Biryani">Biryani</option>
          <option value="Snacks">Snacks</option>
          <option value="Desserts">Desserts</option>
          <option value="Beverages">Beverages</option>
          <option value="Thali">Thali</option>
        </select>

        <button
          onClick={() => setVegOnly(!vegOnly)}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-lg border text-sm font-medium transition-colors ${vegOnly ? 'bg-success text-success-foreground border-success' : 'bg-card border-border text-muted-foreground hover:bg-muted'}`}
        >
          <Filter className="h-4 w-4" />
          {vegOnly ? 'Veg Only ✓' : 'Veg Only'}
        </button>
      </div>

      {pnrDetails && onRouteRestaurants !== null && (
        <div className="flex flex-wrap gap-2 mb-5">
          {pnrDetails.route.map((stop, i) => {
            const hasRestaurant = restaurants.some(r =>
              r.deliveryStation.toLowerCase().includes((stop?.station || '').toLowerCase()) ||
              (stop?.station || '').toLowerCase().includes(r.deliveryStation.toLowerCase())
            );
            return (
              <span
                key={i}
                className={`text-xs px-3 py-1 rounded-full border font-medium ${hasRestaurant ? 'bg-primary/10 border-primary/30 text-primary' : 'bg-muted border-border text-muted-foreground'}`}
              >
                {stop.code}
                {hasRestaurant && <span className="ml-1">🍽️</span>}
              </span>
            );
          })}
          <span className="text-xs text-muted-foreground self-center ml-1">🍽️ = food available</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-1 sm:col-span-2 lg:col-span-3 text-center py-12 text-muted-foreground">
            <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
            Loading restaurants...
          </div>
        ) : filtered.length === 0 ? (
          <div className="col-span-1 sm:col-span-2 lg:col-span-3 text-center py-16 text-muted-foreground">
            <p className="text-lg">No restaurants found on your route</p>
            <p className="text-sm">{pnrDetails ? 'No partner restaurants at your train stops yet' : 'Try adjusting your search or filters'}</p>
          </div>
        ) : (
          filtered.map((r, i) => (
            <motion.div
              key={r.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -4 }}
              transition={{ delay: i * 0.05, type: "spring", stiffness: 300 }}
              onClick={() => navigate(`/menu?restaurant=${r.id}`)}
              className="bg-card rounded-xl overflow-hidden shadow-sm border hover:shadow-xl transition-all duration-300 cursor-pointer group"
            >
              <div className="relative h-48 overflow-hidden">
                <motion.img 
                  src={r.image} 
                  alt={r.name} 
                  className="w-full h-full object-cover"
                  whileHover={{ scale: 1.1 }}
                  transition={{ duration: 0.3 }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                {r.isVeg && (
                  <motion.span 
                    initial={{ scale: 0.8 }}
                    animate={{ scale: 1 }}
                    className="absolute top-3 left-3 bg-success text-success-foreground text-xs px-2 py-1 rounded-md font-medium flex items-center gap-1"
                  >
                    <span className="w-2 h-2 bg-success-foreground rounded-full"></span>
                    Pure Veg
                  </motion.span>
                )}
                <motion.span 
                  initial={{ x: 20 }}
                  animate={{ x: 0 }}
                  transition={{ delay: i * 0.05 + 0.1 }}
                  className="absolute bottom-3 right-3 bg-card/90 backdrop-blur-sm text-xs px-2 py-1 rounded-md font-medium"
                >
                  {r.priceRange || '$$'}
                </motion.span>
                <motion.div 
                  initial={{ opacity: 0 }}
                  whileHover={{ opacity: 1 }}
                  className="absolute inset-0 flex items-center justify-center"
                >
                  <div className="bg-primary/90 text-primary-foreground px-4 py-2 rounded-lg font-medium flex items-center gap-2">
                    <UtensilsCrossed className="h-4 w-4" />
                    View Menu
                  </div>
                </motion.div>
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="font-semibold group-hover:text-primary transition-colors">{r.name}</h3>
                  <motion.span 
                    initial={{ scale: 0.8 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: i * 0.05 + 0.15 }}
                    className="flex items-center gap-1 bg-success/10 text-success text-xs font-semibold px-2 py-0.5 rounded"
                  >
                    <Star className="h-3 w-3 fill-current" /> {r.rating}
                  </motion.span>
                </div>
                <p className="text-sm text-muted-foreground mb-2">{r.cuisine}</p>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3 w-3" /> 
                    <span className="truncate max-w-20">{r.deliveryStation}</span>
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" /> {r.deliveryTime}
                  </span>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </main>
  );
};

export default Restaurants;
