import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Star, MapPin, Clock, Search, Filter } from 'lucide-react';
import { motion } from 'framer-motion';
import { restaurants } from '@/data/mockData';

const Restaurants = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [vegOnly, setVegOnly] = useState(false);

  const filtered = restaurants.filter(r => {
    const matchSearch = r.name.toLowerCase().includes(search.toLowerCase()) || r.cuisine.toLowerCase().includes(search.toLowerCase());
    return matchSearch && (!vegOnly || r.isVeg);
  });

  return (
    <main className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-2">Restaurants Near Your Route</h1>
      <p className="text-muted-foreground mb-6">Fresh food from verified restaurants at upcoming stations</p>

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
          <p className="text-lg">No restaurants found</p>
          <p className="text-sm">Try adjusting your search or filters</p>
        </div>
      )}
    </main>
  );
};

export default Restaurants;
