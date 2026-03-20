import { useState, useEffect } from 'react';
import { MapPin, Navigation, Phone } from 'lucide-react';
import { motion } from 'framer-motion';

interface SimpleMapProps {
  currentLocation?: { lat: number; lng: number };
  destinationLocation?: { lat: number; lng: number; address: string };
  deliveryPartnerLocation?: { lat: number; lng: number };
}

const SimpleMap = ({ currentLocation, destinationLocation, deliveryPartnerLocation }: SimpleMapProps) => {
  const [mapUrl, setMapUrl] = useState('');

  useEffect(() => {
    // Generate OpenStreetMap URL with markers
    const locations = [];
    
    if (deliveryPartnerLocation) {
      locations.push(`${deliveryPartnerLocation.lat},${deliveryPartnerLocation.lng}`);
    }
    if (destinationLocation) {
      locations.push(`${destinationLocation.lat},${destinationLocation.lng}`);
    }
    if (currentLocation) {
      locations.push(`${currentLocation.lat},${currentLocation.lng}`);
    }

    if (locations.length > 0) {
      const bbox = locations.join('/');
      const url = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${locations.join(';')}`;
      setMapUrl(url);
    }
  }, [currentLocation, destinationLocation, deliveryPartnerLocation]);

  return (
    <div className="bg-white rounded-xl border p-6">
      <h2 className="text-lg font-semibold mb-4">Live Location Map</h2>
      
      <div className="bg-gray-100 rounded-lg overflow-hidden" style={{ height: '400px' }}>
        {mapUrl ? (
          <iframe
            src={mapUrl}
            width="100%"
            height="400"
            style={{ border: 0 }}
            allowFullScreen
            loading="lazy"
            title="Live Order Tracking Map"
          />
        ) : (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <MapPin className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">Loading map...</p>
            </div>
          </div>
        )}
      </div>

      <div className="mt-4 grid grid-cols-3 gap-4">
        {currentLocation && (
          <div className="text-center">
            <div className="w-3 h-3 bg-blue-500 rounded-full mx-auto mb-2"></div>
            <p className="text-sm font-medium">Your Location</p>
            <p className="text-xs text-muted-foreground">
              {currentLocation.lat.toFixed(4)}, {currentLocation.lng.toFixed(4)}
            </p>
          </div>
        )}
        
        {deliveryPartnerLocation && (
          <div className="text-center">
            <div className="w-3 h-3 bg-green-500 rounded-full mx-auto mb-2"></div>
            <p className="text-sm font-medium">Delivery Partner</p>
            <p className="text-xs text-muted-foreground">
              {deliveryPartnerLocation.lat.toFixed(4)}, {deliveryPartnerLocation.lng.toFixed(4)}
            </p>
          </div>
        )}
        
        {destinationLocation && (
          <div className="text-center">
            <div className="w-3 h-3 bg-red-500 rounded-full mx-auto mb-2"></div>
            <p className="text-sm font-medium">Destination</p>
            <p className="text-xs text-muted-foreground">
              {destinationLocation.lat.toFixed(4)}, {destinationLocation.lng.toFixed(4)}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SimpleMap;
