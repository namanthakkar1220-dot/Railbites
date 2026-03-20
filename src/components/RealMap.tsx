import { useState, useEffect, useRef } from 'react';
import { MapPin, Navigation, Phone, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';

interface RealMapProps {
  currentLocation?: { lat: number; lng: number };
  destinationLocation?: { lat: number; lng: number; address: string };
  deliveryPartnerLocation?: { lat: number; lng: number };
}

const RealMap = ({ currentLocation, destinationLocation, deliveryPartnerLocation }: RealMapProps) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const [mapLoaded, setMapLoaded] = useState(false);

  useEffect(() => {
    // Initialize map with OpenStreetMap (free)
    if (mapRef.current && !mapLoaded) {
      const mapHTML = `
        <iframe 
          width="100%" 
          height="400" 
          frameborder="0" 
          style="border:0" 
          src="https://www.openstreetmap.org/export/embed.html?bbox=${getMapBounds()}&layer=mapnik"
          allowfullscreen>
        </iframe>
      `;
      mapRef.current.innerHTML = mapHTML;
      setMapLoaded(true);
    }
  }, [currentLocation, destinationLocation, deliveryPartnerLocation]);

  const getMapBounds = () => {
    const locations = [currentLocation, destinationLocation, deliveryPartnerLocation].filter(Boolean);
    if (locations.length === 0) return '77.2090,28.6139,77.3090,28.7139'; // Delhi default
    
    const lats = locations.map(l => l!.lat);
    const lngs = locations.map(l => l!.lng);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);
    
    return `${minLng},${minLat},${maxLng},${maxLat}`;
  };

  return (
    <div className="bg-white rounded-xl border p-6">
      <h2 className="text-lg font-semibold mb-4">Live Location Map</h2>
      
      <div ref={mapRef} className="bg-gray-100 rounded-lg overflow-hidden" style={{ height: '400px' }}>
        {!mapLoaded && (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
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

export default RealMap;
