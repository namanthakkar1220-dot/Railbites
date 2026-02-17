import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, Clock, Star, ArrowRight, Percent, Train, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { restaurants, offers } from '@/data/mockData';
import { lookupPnr, type PnrDetails } from '@/data/mockPnr';
import heroImage from '@/assets/hero-train-food.jpg';

const Index = () => {
  const [pnr, setPnr] = useState('');
  const [pnrResult, setPnrResult] = useState<PnrDetails | null>(null);
  const [pnrError, setPnrError] = useState('');
  const [searching, setSearching] = useState(false);
  const navigate = useNavigate();

  const handlePnrSearch = () => {
    if (pnr.length !== 10) {
      setPnrError('Please enter a valid 10-digit PNR number');
      setPnrResult(null);
      return;
    }
    setPnrError('');
    setSearching(true);
    // Simulate API delay
    setTimeout(() => {
      const result = lookupPnr(pnr);
      if (result) {
        setPnrResult(result);
        sessionStorage.setItem('pnrDetails', JSON.stringify(result));
      } else {
        setPnrError('Invalid PNR number');
      }
      setSearching(false);
    }, 800);
  };

  const handleProceedToRestaurants = () => {
    navigate('/restaurants');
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
          </motion.div>
        </div>
      </section>

      {/* PNR Result */}
      {pnrResult && (
        <section className="container mx-auto px-4 -mt-6 relative z-10 mb-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-card rounded-xl border shadow-lg p-6"
          >
            <div className="flex items-center gap-2 mb-4">
              <Train className="h-5 w-5 text-primary" />
              <h2 className="font-bold text-lg">PNR Status — {pnrResult.pnr}</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div className="space-y-2 text-sm">
                <div><span className="text-muted-foreground">Train:</span> <strong>{pnrResult.trainName}</strong> ({pnrResult.trainNumber})</div>
                <div><span className="text-muted-foreground">Date:</span> <strong>{pnrResult.journeyDate}</strong></div>
                <div><span className="text-muted-foreground">From:</span> <strong>{pnrResult.from.station}</strong> at {pnrResult.from.departure}</div>
                <div><span className="text-muted-foreground">To:</span> <strong>{pnrResult.to.station}</strong> at {pnrResult.to.arrival}</div>
              </div>
              <div>
                <h4 className="font-semibold text-sm mb-2">Passengers</h4>
                <div className="space-y-1.5">
                  {pnrResult.passengers.map((p, i) => (
                    <div key={i} className="flex items-center gap-3 text-sm bg-muted/50 rounded-lg px-3 py-2">
                      <span className="font-medium">{p.name}</span>
                      <span className="text-muted-foreground text-xs">{p.age}/{p.gender}</span>
                      <span className="ml-auto text-xs font-mono">{p.coach}-{p.seat}</span>
                      <span className="text-success text-xs font-bold">{p.status}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Route */}
            <div className="mb-4">
              <h4 className="font-semibold text-sm mb-2">Route</h4>
              <div className="flex gap-1 overflow-x-auto pb-2">
                {pnrResult.route.map((stop, i) => (
                  <div key={i} className="flex items-center gap-1 shrink-0">
                    <div className="text-center">
                      <div className="text-xs font-medium">{stop.code}</div>
                      <div className="w-3 h-3 rounded-full bg-primary mx-auto my-1" />
                      <div className="text-[10px] text-muted-foreground">{stop.arrival !== '--' ? stop.arrival : stop.departure}</div>
                    </div>
                    {i < pnrResult.route.length - 1 && <div className="w-8 h-0.5 bg-primary/30 mt-[-4px]" />}
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={handleProceedToRestaurants}
              className="gradient-primary text-primary-foreground px-6 py-3 rounded-lg font-semibold text-sm hover:opacity-90 transition-opacity flex items-center gap-2"
            >
              Browse Restaurants on Your Route <ArrowRight className="h-4 w-4" />
            </button>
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

export default Index;
