import { getPNRStatus } from "../api/pnrApi";
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, Clock, Star, ArrowRight, Percent, Train, AlertCircle, User, Calendar, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { restaurants, offers } from '@/data/mockData';
import heroImage from '@/assets/hero-train-food.jpg';
import { supabase } from "../supabaseClient";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

const Index = () => {
  const [pnr, setPnr] = useState('');
  const [pnrResult, setPnrResult] = useState<any>(null);
  const [pnrError, setPnrError] = useState('');
  const [searching, setSearching] = useState(false);
  const navigate = useNavigate();
  const [showStations, setShowStations] = useState(false);
  const [selectedStation, setSelectedStation] = useState<any>(null);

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

  const navigateToRestaurants = () => {
    if (pnrResult?.trainNumber) {
      navigate(`/route?train=${pnrResult.trainNumber}`);
    } else {
      navigate('/restaurants');
    }
  };
  {pnrResult && (
  <div className="mt-5">

    {/* Filter Button */}
    <div className="flex justify-between items-center mb-2">
      <h3 className="text-white text-sm">Select Station</h3>
      <button
        onClick={() => setShowStations(prev => !prev)}
        className="bg-primary text-white px-3 py-1 rounded"
      >
        {showStations ? "Hide" : "Show"} Route
      </button>
    </div>

    {/* Horizontal Stations */}
    {showStations && (
      <div className="flex gap-3 overflow-x-auto">
        {pnrResult?.route?.map((station: any, index: number) => (
          <div
            key={index}
            onClick={() => setSelectedStation(station)}
            className="min-w-[120px] bg-white/10 text-white p-2 rounded cursor-pointer"
          >
            <div>{station.code}</div>
            <div className="text-xs">{station.name}</div>
          </div>
        ))}
      </div>
    )}

  </div>
)}

  return (
    <main>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img 
            src={heroImage} 
            alt="Delicious food in train" 
            className="w-full h-full object-cover"
            onError={(e) => {
              e.currentTarget.src = 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=1200&h=600&fit=crop&auto=format';
            }}
          />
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
              Fresh Food,<br />
              <span className="text-gradient">Delivered to Your Seat</span>
            </h1>
            <p className="text-lg text-background/80 mb-8">
              Order from top restaurants and get food delivered right at your train seat. Enter your PNR to get started.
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
  <div className="mt-6">

    {/* Filter Button */}
    <div className="flex items-center justify-between mb-3">
      <h3 className="text-white text-sm font-semibold">Select Station</h3>
      <button
        onClick={() => setShowStations(prev => !prev)}
        className="text-xs bg-primary text-white px-3 py-1 rounded-md"
      >
        {showStations ? "Hide" : "Show"} Route
      </button>
    </div>

    {/* Horizontal Scroll Stations */}
    {showStations && (
      <div className="flex gap-3 overflow-x-auto pb-2">
        {pnrResult.route.map((station: any, index: number) => (
          <div
            key={index}
            onClick={() => setSelectedStation(station)}
            className={`min-w-[120px] cursor-pointer px-3 py-2 rounded-lg text-center text-xs 
              ${selectedStation?.code === station.code 
                ? "bg-primary text-white" 
                : "bg-white/10 text-white"}`}
          >
            <div className="font-semibold">{station.code}</div>
            <div className="text-[10px] opacity-70">
              {station.name}
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
)}
          </motion.div>
        </div>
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

                <div className="mt-6 flex justify-end">
                  <Button 
                    onClick={navigateToRestaurants}
                    className="w-full md:w-auto text-lg py-6 group gradient-primary border-0"
                  >
                    View Train Route & Food Options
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
                <img 
                  src={r.image} 
                  alt={r.name} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.src = 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&h=300&fit=crop&auto=format';
                  }}
                />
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

export default Index;
