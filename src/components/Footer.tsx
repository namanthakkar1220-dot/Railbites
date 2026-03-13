import { Train } from 'lucide-react';
import { Link } from 'react-router-dom';

const Footer = () => (
  <footer className="bg-foreground text-background/80 mt-16">
    <div className="container mx-auto px-4 py-12">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="gradient-primary p-2 rounded-lg">
              <Train className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold font-display text-background">RailBites</span>
          </div>
          <p className="text-sm text-background/60">Order delicious food right to your train seat. Fresh, hygienic, and delivered on time.</p>
        </div>
        <div>
          <h4 className="font-semibold text-background mb-3 text-sm">Quick Links</h4>
          <div className="space-y-2">
            {['/', '/restaurants', '/menu', '/track', '/admin'].map((path, i) => (
              <Link key={path} to={path} className="block text-sm text-background/60 hover:text-primary transition-colors">
                {['Home', 'Restaurants', 'Menu', 'Track Order', 'Admin Panel'][i]}
              </Link>
            ))}
          </div>
        </div>
        <div>
          <h4 className="font-semibold text-background mb-3 text-sm">Support</h4>
          <div className="space-y-2 text-sm text-background/60">
            <p>📞 1800-123-4567</p>
            <p>✉️ support@railbites.in</p>
            <p>Available 24/7</p>
          </div>
        </div>
        <div>
          <h4 className="font-semibold text-background mb-3 text-sm">Download App</h4>
          <p className="text-sm text-background/60 mb-2">Coming soon on Android & iOS</p>
        </div>
      </div>
      <div className="border-t border-background/10 mt-8 pt-6 text-center text-sm text-background/40">
        © 2026 RailBites. All rights reserved.
      </div>
    </div>
  </footer>
);

export default Footer;
