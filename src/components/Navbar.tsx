import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShoppingCart, Menu, X, Train, User, AlertCircle, DollarSign } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/hooks/useAuth';


interface Props {
  onLoginClick: () => void;
}
const Navbar = ({ onLoginClick }: Props) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { totalItems } = useCart();
  const location = useLocation();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
  };

  const links = [
    { to: '/', label: 'Home' },
    { to: '/restaurants', label: 'Restaurants' },
    { to: '/menu', label: 'Menu' },
    { to: '/track', label: 'Track Order' },
    { to: '/vendor', label: 'Vendor Panel' },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-50 bg-card/95 backdrop-blur-md border-b shadow-sm">
      <div className="container mx-auto px-4 flex items-center justify-between h-16">
        <Link to="/" className="flex items-center gap-2">
          <div className="gradient-primary p-2 rounded-lg">
            <Train className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="text-xl font-bold font-display text-gradient">RailBites</span>
        </Link>

        {/* Desktop */}
        <div className="hidden md:flex items-center gap-6">
          {links.map(l => (
            <Link
              key={l.to}
              to={l.to}
              className={`text-sm font-medium transition-colors hover:text-primary ${isActive(l.to) ? 'text-primary' : 'text-muted-foreground'}`}
            >
              {l.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <div className="hidden md:flex items-center gap-4">
              <Link to="/profile" className="flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
                <User className="h-4 w-4" />
                Hello, {user.name || 'User'}
              </Link>
              <button onClick={handleLogout} className="text-sm font-medium text-muted-foreground hover:text-destructive transition-colors">
                Logout
              </button>
            </div>
          ) : (
            <button onClick={onLoginClick} className="hidden md:flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
              <User className="h-4 w-4" />
              Login
            </button>
          )}

          <Link to="/cart" className="relative p-2 hover:bg-muted rounded-lg transition-colors">
            <ShoppingCart className="h-5 w-5" />
            {totalItems > 0 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-xs w-5 h-5 rounded-full flex items-center justify-center font-semibold"
              >
                {totalItems}
              </motion.span>
            )}
          </Link>

          <button className="md:hidden p-2" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden overflow-hidden bg-card border-b"
          >
            <div className="px-4 py-3 space-y-2">
              {links.map(l => (
                <Link
                  key={l.to}
                  to={l.to}
                  onClick={() => setMobileOpen(false)}
                  className={`block px-3 py-2 rounded-lg text-sm font-medium transition-colors ${isActive(l.to) ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted'}`}
                >
                  {l.label}
                </Link>
              ))}
                {user ? (
                  <div className="space-y-1">
                    <Link to="/profile" className="w-full text-left px-3 py-2 flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-primary hover:bg-muted transition-colors rounded-lg">
                      <User className="h-4 w-4" />
                      Hello, {user.name || 'User'}
                    </Link>
                    <button onClick={() => { handleLogout(); setMobileOpen(false); }} className="w-full text-left px-3 py-2 flex items-center gap-1 text-sm font-medium text-destructive hover:bg-muted transition-colors rounded-lg">
                      Logout
                    </button>
                  </div>
                ) : (
                  <button onClick={() => { onLoginClick(); setMobileOpen(false); }} className="w-full text-left px-3 py-2 flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-primary hover:bg-muted transition-colors rounded-lg">
                    <User className="h-4 w-4" />
                    Login
                  </button>
                )}
                </div>
                </motion.div>
              )}
              </AnimatePresence>
              </nav>
              );
            };
export default Navbar;
