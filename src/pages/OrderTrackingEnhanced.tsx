import { useState, useEffect, useRef } from 'react';
import { MapPin, Navigation, Clock, Phone, CheckCircle, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface OrderTrackingProps {
  orderId: string;
  pnr: string;
}

interface TrackingData {
  orderId: string;
  status: 'preparing' | 'picked_up' | 'in_transit' | 'delivered' | 'cancelled';
  currentLocation?: {
    lat: number;
    lng: number;
    address: string;
  };
  deliveryPartner?: {
    name: string;
    phone: string;
    photo: string;
  };
  estimatedTime: number; // minutes
  actualTime?: number; // minutes
  updates: {
    timestamp: string;
    status: string;
    message: string;
  }[];
}

const OrderTracking = ({ orderId, pnr }: OrderTrackingProps) => {
  const [trackingData, setTrackingData] = useState<TrackingData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [mapCenter, setMapCenter] = useState({ lat: 28.6139, lng: 77.2090 }); // Default to Delhi
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Simulate real-time tracking
  useEffect(() => {
    const fetchTrackingData = async () => {
      try {
        setLoading(true);
        
        // Simulate API call - replace with actual API
        const mockData: TrackingData = {
          orderId,
          status: 'in_transit',
          currentLocation: {
            lat: 28.6139 + Math.random() * 0.01,
            lng: 77.2090 + Math.random() * 0.01,
            address: 'Near New Delhi Railway Station'
          },
          deliveryPartner: {
            name: 'Rajesh Kumar',
            phone: '+919876543210',
            photo: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face'
          },
          estimatedTime: 25,
          updates: [
            {
              timestamp: new Date(Date.now() - 30 * 60000).toISOString(),
              status: 'preparing',
              message: 'Order confirmed and being prepared'
            },
            {
              timestamp: new Date(Date.now() - 20 * 60000).toISOString(),
              status: 'picked_up',
              message: 'Delivery partner picked up your order'
            },
            {
              timestamp: new Date().toISOString(),
              status: 'in_transit',
              message: 'Delivery partner is on the way'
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

    // Set up real-time updates
    intervalRef.current = setInterval(() => {
      fetchTrackingData();
    }, 30000); // Update every 30 seconds

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [orderId, pnr]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'preparing': return 'text-yellow-600 bg-yellow-50';
      case 'picked_up': return 'text-blue-600 bg-blue-50';
      case 'in_transit': return 'text-purple-600 bg-purple-50';
      case 'delivered': return 'text-green-600 bg-green-50';
      case 'cancelled': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'preparing': return <Clock className="w-5 h-5" />;
      case 'picked_up': return <CheckCircle className="w-5 h-5" />;
      case 'in_transit': return <Navigation className="w-5 h-5" />;
      case 'delivered': return <CheckCircle className="w-5 h-5" />;
      case 'cancelled': return <AlertCircle className="w-5 h-5" />;
      default: return <Clock className="w-5 h-5" />;
    }
  };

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
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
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
              <h1 className="text-2xl font-bold text-foreground">Order Tracking</h1>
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
        {/* Status Timeline */}
        <div className="bg-white rounded-xl border p-6">
          <h2 className="text-lg font-semibold mb-4">Order Status</h2>
          <div className="space-y-4">
            {trackingData.updates.map((update, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-start space-x-4"
              >
                <div className={`p-2 rounded-full ${getStatusColor(update.status)}`}>
                  {getStatusIcon(update.status)}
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

        {/* Delivery Partner Info */}
        {trackingData.deliveryPartner && (
          <div className="bg-white rounded-xl border p-6">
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
          </div>
        )}

        {/* Live Map */}
        {trackingData.currentLocation && (
          <div className="bg-white rounded-xl border p-6">
            <h2 className="text-lg font-semibold mb-4">Live Location</h2>
            <div className="bg-gray-100 rounded-lg h-64 flex items-center justify-center">
              <div className="text-center">
                <MapPin className="w-8 h-8 text-primary mx-auto mb-2" />
                <p className="text-sm text-muted-foreground mb-1">Current Location</p>
                <p className="font-medium text-foreground">{trackingData.currentLocation.address}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Lat: {trackingData.currentLocation.lat.toFixed(4)}, 
                  Lng: {trackingData.currentLocation.lng.toFixed(4)}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Real-time Updates */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
            <p className="text-sm text-blue-800">
              <strong>Live Tracking Active</strong> - Updates every 30 seconds
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderTracking;
