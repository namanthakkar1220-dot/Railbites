import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, Clock, Star, ArrowRight, Percent } from 'lucide-react';
import { motion } from 'framer-motion';
import { restaurants, offers } from '@/data/mockData';
import heroImage from '@/assets/hero-train-food.jpg';

const Index = () => {
  const [pnr, setPnr] = useState('');
  const navigate = useNavigate();

  const handlePnrSearch = () => {
    if (pnr.length === 10) {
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
                  onChange={e => setPnr(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  className="w-full pl-10 pr-4 py-3 rounded-lg bg-background text-foreground border border-border focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                />
              </div>
              <button
                onClick={handlePnrSearch}
                className="gradient-primary text-primary-foreground px-6 py-3 rounded-lg font-semibold text-sm hover:opacity-90 transition-opacity"
              >
                Find Food
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Offers */}
      <section className="container mx-auto px-4 -mt-8 relative z-10">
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
