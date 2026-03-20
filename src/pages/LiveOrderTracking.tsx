import { useState, useEffect } from 'react';
import { MapPin, Navigation, Phone } from 'lucide-react';
import { motion } from 'framer-motion';
import SimpleMap from '../components/SimpleMap';

interface LiveOrderTrackingProps {
  orderId?: string;
  pnr?: string;
}

const LiveOrderTracking = ({ orderId = "RB123456", pnr = "1234567890" }: LiveOrderTrackingProps) => {
  const [trackingData, setTrackingData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');

  // Real locations (you can update these with actual addresses)
  const realLocations = {
    // New Delhi Railway Station (example destination)
    destination: {
      lat: 28.6139,
      lng: 77.2090,
      address: "New Delhi Railway Station, Paharganj, Delhi"
    },
    // Example delivery partner location (moving)
    deliveryPartner: {
      lat: 28.6150,
      lng: 77.2080,
      address: "Near Connaught Place, Delhi"
    },
    // Your current location (update this to your real location)
    current: {
      lat: 28.6170,
      lng: 77.2120,
      address: "Your current location in Delhi"
    }
  };

  useEffect(() => {
    const fetchTrackingData = async () => {
      try {
        setLoading(true);
        
        // Simulate real-time tracking with real locations
        const mockData = {
          orderId,
          status: 'in_transit',
          currentLocation: realLocations.deliveryPartner,
          destinationLocation: realLocations.destination,
          userLocation: realLocations.current,
          deliveryPartner: {
            name: 'Rajesh Kumar',
            phone: '+919876543210',
            photo: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face'
          },
          estimatedTime: 15,
          distance: 2.5,
          updates: [
            {
              timestamp: new Date(Date.now() - 30 * 60000).toISOString(),
              status: 'preparing',
              message: 'Order confirmed and being prepared at Pizza Express'
            },
            {
              timestamp: new Date(Date.now() - 20 * 60000).toISOString(),
              status: 'picked_up',
              message: 'Delivery partner picked up your order'
            },
            {
              timestamp: new Date().toISOString(),
              status: 'in_transit',
              message: 'Delivery partner is on the way to your location'
            }
          ]
        };

        setTrackingData(mockData);
        setError('');
      } catch (err) {
        setError('Failed to fetch tracking data');
        console.error('Tracking error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchTrackingData();

    // Update location every 30 seconds to simulate movement
    const interval = setInterval(() => {
      if (trackingData && trackingData.status === 'in_transit') {
        // Simulate delivery partner moving closer
        const newLat = trackingData.currentLocation.lat + 0.0001;
        const newLng = trackingData.currentLocation.lng + 0.0001;
        
        setTrackingData(prev => ({
          ...prev!,
          currentLocation: {
            ...prev!.currentLocation,
            lat: newLat,
            lng: newLng
          }
        }));
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [orderId, pnr]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading tracking data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-6">
          <MapPin className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">Tracking Error</h2>
          <p className="text-muted-foreground mb-4">{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!trackingData) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Live Order Tracking</h1>
              <p className="text-sm text-muted-foreground">Order #{orderId}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">PNR: {pnr}</p>
              <p className="text-lg font-semibold text-primary">
                ETA: {trackingData.estimatedTime} mins
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-4 space-y-6">
        {/* Real Map */}
        <SimpleMap 
          currentLocation={trackingData.userLocation}
          destinationLocation={trackingData.destinationLocation}
          deliveryPartnerLocation={trackingData.currentLocation}
        />

        {/* Delivery Partner Info */}
        {trackingData.deliveryPartner && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl border p-6"
          >
            <h2 className="text-lg font-semibold mb-4">Delivery Partner</h2>
            <div className="flex items-center space-x-4">
              <img 
                src={trackingData.deliveryPartner.photo}
                alt={trackingData.deliveryPartner.name}
                className="w-16 h-16 rounded-full object-cover"
              />
              <div className="flex-1">
                <p className="font-semibold text-foreground">{trackingData.deliveryPartner.name}</p>
                <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                  <Phone className="w-4 h-4" />
                  <a href={`tel:${trackingData.deliveryPartner.phone}`} className="hover:text-primary">
                    {trackingData.deliveryPartner.phone}
                  </a>
                </div>
                <p className="text-sm text-muted-foreground mt-1">
                  Distance: {trackingData.distance} km away
                </p>
              </div>
              <div className="flex space-x-2">
                <button className="p-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-colors">
                  <Phone className="w-5 h-5" />
                </button>
                <button className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors">
                  <Navigation className="w-5 h-5" />
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Location Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-xl border p-6"
          >
            <h3 className="font-semibold text-foreground mb-3">Pickup Location</h3>
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Pizza Express</p>
              <p className="text-sm font-medium">Connaught Place, Delhi</p>
              <p className="text-xs text-muted-foreground">
                28.6150° N, 77.2080° E
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-xl border p-6"
          >
            <h3 className="font-semibold text-foreground mb-3">Delivery Location</h3>
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">New Delhi Railway Station</p>
              <p className="text-sm font-medium">Platform 1, Paharganj</p>
              <p className="text-xs text-muted-foreground">
                28.6139° N, 77.2090° E
              </p>
            </div>
          </motion.div>
        </div>

        {/* Live Updates */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
            <p className="text-sm text-blue-800">
              <strong>Live Tracking Active</strong> - Updates every 30 seconds
            </p>
          </div>
        </div>

        {/* Status Timeline */}
        <div className="bg-white rounded-xl border p-6">
          <h2 className="text-lg font-semibold mb-4">Order Status</h2>
          <div className="space-y-4">
            {trackingData.updates.map((update: any, index: number) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-start space-x-4"
              >
                <div className="p-2 rounded-full bg-green-50 text-green-600">
                  <CheckCircle className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-foreground">{update.message}</p>
                  <p className="text-sm text-muted-foreground">
                    {new Date(update.timestamp).toLocaleString()}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveOrderTracking;
