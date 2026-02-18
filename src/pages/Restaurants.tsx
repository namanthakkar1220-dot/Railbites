import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Star, MapPin, Clock, Search, Filter, Train, X, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { restaurants } from '@/data/mockData';
import type { PnrDetails } from '@/data/mockPnr';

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
  const [search, setSearch] = useState('');
  const [vegOnly, setVegOnly] = useState(false);
  const [remaining, setRemaining] = useState<number>(0);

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
    if (!pnrDetails) return null;
    return pnrDetails.route.map(s => s.station.toLowerCase());
  }, [pnrDetails]);

  const onRouteRestaurants = useMemo(() => {
    if (!routeStations) return null;
    return restaurants.filter(r =>
      routeStations.some(station => r.deliveryStation.toLowerCase().includes(station) || station.includes(r.deliveryStation.toLowerCase()))
    );
  }, [routeStations]);

  const sourceList = onRouteRestaurants ?? restaurants;

  const filtered = sourceList.filter(r => {
    const matchSearch = r.name.toLowerCase().includes(search.toLowerCase()) || r.cuisine.toLowerCase().includes(search.toLowerCase());
    return matchSearch && (!vegOnly || r.isVeg);
  });

  const { h, m, s } = formatCountdown(remaining);
  const isUrgent = remaining > 0 && remaining < 10 * 60 * 1000;
  const arrived = remaining <= 0 && !!nextStation;

  return (
    <main className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-2">Restaurants Near Your Route</h1>

      {pnrDetails && nextStation ? (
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


      <div className="flex flex-col sm:flex-row gap-3 mb-8">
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
              r.deliveryStation.toLowerCase().includes(stop.station.toLowerCase()) ||
              stop.station.toLowerCase().includes(r.deliveryStation.toLowerCase())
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
        {filtered.map((r, i) => (
          <motion.div
            key={r.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            onClick={() => navigate(`/menu?restaurant=${r.id}`)}
            className="bg-card rounded-xl overflow-hidden shadow-sm border hover:shadow-md transition-shadow cursor-pointer group"
          >
            <div className="relative h-48 overflow-hidden">
              <img src={r.image} alt={r.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              {r.isVeg && (
                <span className="absolute top-3 left-3 bg-success text-success-foreground text-xs px-2 py-1 rounded-md font-medium">Pure Veg</span>
              )}
              <span className="absolute bottom-3 right-3 bg-card/90 backdrop-blur-sm text-xs px-2 py-1 rounded-md font-medium">{r.priceRange}</span>
            </div>
            <div className="p-4">
              <div className="flex items-center justify-between mb-1">
                <h3 className="font-semibold">{r.name}</h3>
                <span className="flex items-center gap-1 bg-success/10 text-success text-xs font-semibold px-2 py-0.5 rounded">
                  <Star className="h-3 w-3 fill-current" /> {r.rating}
                </span>
              </div>
              <p className="text-sm text-muted-foreground mb-2">{r.cuisine}</p>
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {r.deliveryStation}</span>
                <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {r.deliveryTime}</span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
      {filtered.length === 0 && (
        <div className="text-center py-16 text-muted-foreground">
          <p className="text-lg">No restaurants found on your route</p>
          <p className="text-sm">{pnrDetails ? 'No partner restaurants at your train stops yet' : 'Try adjusting your search or filters'}</p>
        </div>
      )}
    </main>
  );
};

export default Restaurants;
