import { getPNRStatus } from "../api/pnrApi";
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, Clock, Star, ArrowRight, Percent, Train, AlertCircle, User, Calendar, ChevronRight, Navigation, AlertTriangle, DollarSign, Bell } from 'lucide-react';
import { motion } from 'framer-motion';
import { restaurants, offers } from '@/data/mockData';
import heroImage from '@/assets/hero-train-food.jpg';
import { supabase } from "../supabaseClient";
import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";

const Dashboard = () => {
  const [pnr, setPnr] = useState('');
  const [pnrResult, setPnrResult] = useState<any>(null);
  const [pnrError, setPnrError] = useState('');
  const [searching, setSearching] = useState(false);
  const navigate = useNavigate();
  const [showStations, setShowStations] = useState(false);
  const [selectedStation, setSelectedStation] = useState<any>(null);
  const [userName, setUserName] = useState('');
  const [dbRestaurants, setDbRestaurants] = useState<any[]>([]);

  useEffect(() => {
    const fetchUserAndData = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          setUserName(user.user_metadata?.full_name || user.email?.split('@')[0] || 'Passenger');
        }
      } catch (err) {
        console.log('Auth check skipped');
      }
      
      try {
        const { data: resData, error } = await supabase.from('restaurants').select('delivery_station');
        if (error) {
          console.warn('Restaurants table not found, using mock data:', error.message);
          setDbRestaurants([]);
        } else if (resData) {
          setDbRestaurants(resData);
        }
      } catch (err) {
        console.warn('Failed to fetch restaurants:', err);
        setDbRestaurants([]);
      }
    };
    fetchUserAndData();
  }, []);

  const foodStationsSet = useMemo(() => {
    const stations = new Set<string>();
    // Add from DB
    dbRestaurants.forEach(r => stations.add(r.delivery_station.toUpperCase()));
    // Fallback/Mock just in case
    restaurants.forEach(r => stations.add(r.deliveryStation.toUpperCase()));
    return stations;
  }, [dbRestaurants]);

  const recommendedStation = useMemo(() => {
    if (!pnrResult?.route) return null;
    return pnrResult.route.find((s: any) => foodStationsSet.has(s.code.toUpperCase()) || foodStationsSet.has(s.name.toUpperCase()));
  }, [pnrResult, foodStationsSet]);

  const handlePnrSearch = async () => {
    try {
      if (!pnr || pnr.length !== 10) {
        setPnrError('Please enter a valid 10-digit PNR number');
        return;
      }
      setSearching(true);
      setPnrError('');
      
      const data = await getPNRStatus(pnr);
      
      // Navigate to dashboard where pnr flow is handled well
      localStorage.setItem('currentPnrDetails', JSON.stringify(data));
      setPnrResult(data);
      
    } catch (err: any) {
      setPnrError(err.message || 'Failed to fetch PNR status');
      setPnrResult(null);
    } finally {
      setSearching(false);
    }
  };

  const navigateToRestaurants = (stationCode?: string) => {
    if (stationCode) {
      navigate(`/restaurants?station=${stationCode}`);
    } else if (pnrResult?.trainNumber) {
      navigate(`/route?train=${pnrResult.trainNumber}`);
    } else {
      navigate('/restaurants');
    }
  };


  return (
    <main>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img src={heroImage} alt="Delicious food in train" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-foreground/60" />
        </div>
        <div className="relative container mx-auto px-4 py-24 md:py-36">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-2xl"
          >
            <h1 className="text-4xl md:text-6xl font-bold text-background mb-4 leading-tight">
              Welcome back, {userName ? <span className="text-primary">{userName}</span> : 'Traveler'}!<br />
              <span className="text-gradient md:text-5xl text-3xl">Track your journey</span>
            </h1>
            <p className="text-lg text-background/80 mb-8">
              Enter your PNR to track your live train route and see stations where food delivery is available.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 max-w-lg">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Enter 10-digit PNR number"
                  value={pnr}
                  onChange={e => { setPnr(e.target.value.replace(/\D/g, '').slice(0, 10)); setPnrError(''); setPnrResult(null); }}
                  onKeyDown={e => e.key === 'Enter' && handlePnrSearch()}
                  className="w-full pl-10 pr-4 py-3 rounded-lg bg-background text-foreground border border-border focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                />
              </div>
              <button
                onClick={handlePnrSearch}
                disabled={searching}
                className="gradient-primary text-primary-foreground px-6 py-3 rounded-lg font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-60"
              >
                {searching ? 'Searching...' : 'Find Food'}
              </button>
            </div>
            {pnrError && (
              <div className="flex items-center gap-2 mt-3 text-destructive text-sm">
                <AlertCircle className="h-4 w-4" />
                {pnrError}
              </div>
            )}
            {/* ✅ STATION FILTER + HORIZONTAL SCROLL */}
{pnrResult?.route?.length > 0 && (
  <div className="mt-8 bg-black/40 p-4 rounded-xl backdrop-blur-md border border-white/10">
    <div className="flex items-center justify-between mb-4">
      <h3 className="text-white text-lg font-bold">Your Train Route</h3>
      <div className="flex items-center gap-2 text-xs text-white/80">
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-success"></span> Food Available</span>
      </div>
    </div>

    {/* Horizontal Scroll Stations */}
    <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide snap-x">
      {pnrResult.route.map((station: any, index: number) => {
        const hasFood = foodStationsSet.has(station.code.toUpperCase()) || foodStationsSet.has(station.name.toUpperCase());
        return (
          <div
            key={index}
            onClick={() => hasFood && navigateToRestaurants(station.code)}
            className={`snap-center shrink-0 min-w-[140px] px-4 py-3 rounded-xl border transition-all ${
              hasFood ? 'bg-primary/20 hover:bg-primary/30 border-primary cursor-pointer' : 'bg-white/5 border-white/10 opacity-70 cursor-not-allowed'
            }`}
          >
            <div className="flex justify-between items-start mb-1">
               <div className={`font-bold ${hasFood ? 'text-primary' : 'text-white'}`}>{station.code}</div>
               {hasFood && <span className="bg-success text-success-foreground text-[10px] px-1.5 py-0.5 rounded font-bold">FOOD</span>}
            </div>
            <div className="text-xs text-white/90 truncate w-[130px]" title={station.name}>
              {station.name}
            </div>
            <div className="text-[10px] text-white/60 mt-1 font-mono">
              arr: {station.arrivalTime} • dep: {station.departureTime}
            </div>
            
            {hasFood ? (() => {
               // Calculate dynamics for this specific station
               const localVendors = restaurants.filter(r => 
                 r.deliveryStation.toLowerCase() === station.code.toLowerCase() || 
                 r.deliveryStation.toLowerCase().includes(station.code.toLowerCase())
               );
               
               // Grab unique cuisines limited to 2
               const cuisines = Array.from(new Set(localVendors.map(v => v.cuisine))).slice(0, 2);
               
               return (
                 <div className="mt-2 pt-2 border-t border-white/10">
                   {localVendors.length > 0 && (
                     <div className="flex items-center gap-1 mb-1.5">
                       <span className="text-[9px] bg-primary/20 text-primary-foreground px-1.5 py-0.5 rounded font-medium">
                         {localVendors.length} Restaurants
                       </span>
                     </div>
                   )}
                   <div className="text-[9px] text-white/70 truncate w-[130px] mb-2">
                     {cuisines.length > 0 ? cuisines.join(', ') + (localVendors.length > 2 ? '...' : '') : 'Various cuisines'}
                   </div>
                   <button 
                     onClick={(e) => { e.stopPropagation(); navigateToRestaurants(station.code); }}
                     className="w-full text-[10px] font-bold bg-white text-black py-1.5 rounded hover:bg-gray-200 transition-colors"
                   >
                     View Restaurants
                   </button>
                 </div>
               );
            })() : (
              <div className="mt-3 text-[10px] text-white/40 italic text-center">
                Delivery unavailable
              </div>
            )}
          </div>
        );
      })}
    </div>
  </div>
)}
          </motion.div>
        </div>
      </section>

      {/* Quick Actions Section */}
      <section className="container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h2 className="text-2xl font-bold mb-6">Quick Actions</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Button
              onClick={() => navigate('/track')}
              className="h-20 flex-col gap-2 bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200"
              variant="outline"
            >
              <Navigation className="h-6 w-6" />
              <span className="text-sm font-medium">Track Order</span>
            </Button>
            
            <Button
              onClick={() => {
                toast.success("Opening Live GPS Tracking with Real Map...");
                setTimeout(() => navigate("/live-order-tracking"), 1000);
              }}
              className="h-20 flex-col gap-2 bg-green-50 hover:bg-green-100 text-green-700 border-green-200"
              variant="outline"
            >
              <Navigation className="h-6 w-6" />
              <span className="text-sm font-medium">Live GPS Map</span>
            </Button>
            
            <Button
              onClick={() => {
                toast.info("Opening Order Issues...");
                setTimeout(() => navigate("/order-issues"), 1000);
              }}
              className="h-20 flex-col gap-2 bg-orange-50 hover:bg-orange-100 text-orange-700 border-orange-200"
              variant="outline"
            >
              <AlertTriangle className="h-6 w-6" />
              <span className="text-sm font-medium">Report Issue</span>
            </Button>
            
            <Button
              onClick={() => {
                toast.info("Opening Refund System...");
                setTimeout(() => navigate("/refunds"), 1000);
              }}
              className="h-20 flex-col gap-2 bg-purple-50 hover:bg-purple-100 text-purple-700 border-purple-200"
              variant="outline"
            >
              <DollarSign className="h-6 w-6" />
              <span className="text-sm font-medium">Request Refund</span>
            </Button>
          </div>
        </motion.div>
      </section>

      {/* PNR Result Details Section */}
      {pnrResult && (
        <section className="container mx-auto max-w-4xl px-4 relative z-10 mb-12 -mt-10">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="animate-in fade-in slide-in-from-bottom-4 duration-500"
          >
            <Card className="shadow-lg border-primary/20 bg-card">
              <CardHeader>
                <CardTitle className="text-2xl flex items-center gap-2">
                  <Search className="h-6 w-6 text-primary" />
                  Journey Details for PNR: {pnrResult.pnr}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-muted/40 p-6 rounded-xl">
                  {/* Train Info */}
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="bg-primary/20 p-2 rounded-full">
                        <Train className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Train</p>
                        <p className="font-semibold text-lg">{pnrResult.trainNumber} - {pnrResult.trainName}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-3">
                      <div className="bg-primary/20 p-2 rounded-full">
                        <MapPin className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Route</p>
                        <p className="font-medium">{pnrResult.boardingStation} → {pnrResult.destinationStation}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-3">
                      <div className="bg-primary/20 p-2 rounded-full">
                        <Calendar className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Date of Journey</p>
                        <p className="font-medium">
                          {new Date(pnrResult.dateOfJourney).toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'long', day: 'numeric' })}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Passenger Info */}
                  <div className="bg-card p-4 rounded-lg border shadow-sm">
                    <h4 className="font-semibold mb-3 flex items-center gap-2">
                      <User className="h-4 w-4" />
                      Passenger details ({pnrResult.passengerInfo?.length || 0})
                    </h4>
                    <div className="space-y-3">
                      {pnrResult.passengerInfo?.map((p: any, index: number) => (
                        <div key={index} className="flex justify-between items-center border-b last:border-0 pb-2 last:pb-0">
                          <div>
                            <span className="text-sm text-muted-foreground">Passenger {index + 1}</span>
                            <p className="font-medium">Coach {p.coach}, Seat {p.seatNumber}</p>
                          </div>
                          <div className="bg-success/10 text-success px-3 py-1 rounded-full text-sm font-semibold">
                            {p.status}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex flex-col md:flex-row justify-end gap-3">
                  {recommendedStation && (
                    <Button 
                      onClick={() => navigateToRestaurants(recommendedStation.code)}
                      className="w-full md:w-auto text-base py-6 group bg-success hover:bg-success/90 text-success-foreground border-0"
                    >
                      Order from next stop: {recommendedStation.name}
                      <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  )}
                  <Button 
                    onClick={() => navigateToRestaurants()}
                    className="w-full md:w-auto text-base py-6 group gradient-primary border-0"
                  >
                    View All Food Options
                    <ChevronRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </section>
      )}

      {/* Offers */}
      <section className={`container mx-auto px-4 ${!pnrResult ? '-mt-8' : ''} relative z-10`}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {offers.map((offer, i) => (
            <motion.div
              key={offer.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.1 }}
              onClick={() => navigate(`/combos?offer=${offer.id}`)}
              className={`${offer.color} rounded-xl p-5 text-primary-foreground cursor-pointer hover:opacity-90 transition-opacity`}
            >
              <div className="flex items-center gap-2 mb-1">
                <Percent className="h-4 w-4" />
                <span className="font-bold text-lg">{offer.title}</span>
              </div>
              <p className="text-sm opacity-90">{offer.description}</p>
              <p className="text-xs mt-2 opacity-75">Code: {offer.code}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="container mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center mb-10">How It Works</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { icon: '🔍', title: 'Enter PNR', desc: 'Enter your 10-digit PNR to find restaurants at upcoming stations' },
            { icon: '🍽️', title: 'Choose & Order', desc: 'Browse menus, add items to cart, and place your order' },
            { icon: '🚂', title: 'Get Delivered', desc: 'Fresh food delivered right to your seat at the next station' },
          ].map((step, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className="text-center bg-card rounded-xl p-8 shadow-sm border"
            >
              <div className="text-4xl mb-4">{step.icon}</div>
              <h3 className="text-lg font-bold mb-2">{step.title}</h3>
              <p className="text-sm text-muted-foreground">{step.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Featured Restaurants */}
      <section className="container mx-auto px-4 pb-16">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-bold">Popular Restaurants</h2>
          <button onClick={() => navigate('/restaurants')} className="text-primary text-sm font-medium flex items-center gap-1 hover:underline">
            View All <ArrowRight className="h-4 w-4" />
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {restaurants.slice(0, 3).map((r, i) => (
            <motion.div
              key={r.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              onClick={() => navigate('/menu')}
              className="bg-card rounded-xl overflow-hidden shadow-sm border hover:shadow-md transition-shadow cursor-pointer group"
            >
              <div className="relative h-48 overflow-hidden">
                <img src={r.image} alt={r.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                {r.isVeg && (
                  <span className="absolute top-3 left-3 bg-success text-success-foreground text-xs px-2 py-1 rounded-md font-medium">Pure Veg</span>
                )}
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
      </section>
    </main>
  );
};

export default Dashboard;
