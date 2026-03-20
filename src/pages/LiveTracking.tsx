import { useState, useEffect } from 'react';
import { MapPin, Phone, User, Clock, Star, MessageSquare, Navigation, Bell, Settings, X, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

interface DeliveryPartner {
  id: string;
  name: string;
  phone: string;
  photo: string;
  rating: number;
  vehicle: string;
  currentLocation: {
    lat: number;
    lng: number;
    address: string;
  };
  estimatedArrival: string;
  status: 'picking_up' | 'on_the_way' | 'arrived' | 'delivered';
}

interface NotificationSettings {
  orderUpdates: boolean;
  offers: boolean;
  reminders: boolean;
  promotions: boolean;
  deliveryAlerts: boolean;
}

const LiveTracking = () => {
  const navigate = useNavigate();
  const [deliveryPartner, setDeliveryPartner] = useState<DeliveryPartner | null>(null);
  const [orderStatus, setOrderStatus] = useState('preparing');
  const [notifications, setNotifications] = useState([]);
  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>({
    orderUpdates: true,
    offers: true,
    reminders: true,
    promotions: false,
    deliveryAlerts: true
  });
  const [showSettings, setShowSettings] = useState(false);

  // Mock location data (as it was working earlier)
  useEffect(() => {
    const mockDeliveryPartner: DeliveryPartner = {
      id: 'DP001',
      name: 'Rajesh Kumar',
      phone: '+91 98765 43210',
      photo: 'https://images.unsplash.com/photo-1472099645215-590484a6cade?w=150&h=150&fit=crop&crop=face',
      rating: 4.8,
      vehicle: 'Honda Activa - MH12 AB 1234',
      currentLocation: {
        lat: 19.0760,
        lng: 72.8777,
        address: 'Near Andheri Station, Mumbai'
      },
      estimatedArrival: '25 mins',
      status: 'on_the_way'
    };

    // Simulate API call
    setTimeout(() => {
      setDeliveryPartner(mockDeliveryPartner);
      setOrderStatus('on_the_way');
    }, 1000);

    // Simulate location updates
    const locationInterval = setInterval(() => {
      setDeliveryPartner(prev => {
        if (!prev) return null;
        
        // Simulate movement
        const newLat = prev.currentLocation.lat + (Math.random() - 0.5) * 0.001;
        const newLng = prev.currentLocation.lng + (Math.random() - 0.5) * 0.001;
        
        return {
          ...prev,
          currentLocation: {
            ...prev.currentLocation,
            lat: newLat,
            lng: newLng
          },
          estimatedArrival: Math.max(1, parseInt(prev.estimatedArrival) - 1).toString() + ' mins'
        };
      });
    }, 5000);

    return () => clearInterval(locationInterval);
  }, []);

  // Request notification permission
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  // Send push notification
  const sendNotification = (title: string, body: string, icon?: string) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(title, {
        body,
        icon: icon || '/favicon.ico',
        badge: '/favicon.ico'
      });
    }
  };

  // Simulate order status updates
  useEffect(() => {
    const statusUpdates = [
      { status: 'preparing', message: 'Restaurant is preparing your order', time: '2 mins ago' },
      { status: 'ready', message: 'Order is ready for pickup', time: '1 min ago' },
      { status: 'picked_up', message: 'Delivery partner has picked up your order', time: 'Just now' },
      { status: 'on_the_way', message: 'Delivery partner is on the way', time: 'Just now' },
      { status: 'arrived', message: 'Delivery partner has arrived at your location', time: 'Just now' }
    ];

    const interval = setInterval(() => {
      const randomUpdate = statusUpdates[Math.floor(Math.random() * statusUpdates.length)];
      
      if (notificationSettings.orderUpdates) {
        sendNotification('Order Update', randomUpdate.message);
      }
      
      setNotifications(prev => [randomUpdate, ...prev.slice(0, 4)]);
    }, 30000);

    return () => clearInterval(interval);
  }, [notificationSettings.orderUpdates]);

  const updateNotificationSetting = (key: keyof NotificationSettings, value: boolean) => {
    setNotificationSettings(prev => ({ ...prev, [key]: value }));
    toast.success(`Notification settings updated`);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'preparing': return 'text-yellow-600 bg-yellow-50';
      case 'ready': return 'text-blue-600 bg-blue-50';
      case 'picked_up': return 'text-purple-600 bg-purple-50';
      case 'on_the_way': return 'text-green-600 bg-green-50';
      case 'arrived': return 'text-orange-600 bg-orange-50';
      case 'delivered': return 'text-gray-600 bg-gray-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'preparing': return Clock;
      case 'ready': return MessageSquare;
      case 'picked_up': return Navigation;
      case 'on_the_way': return MapPin;
      case 'arrived': return User;
      case 'delivered': return Star;
      default: return Clock;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => navigate('/track')}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Order Tracking
          </button>
        </div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Live Order Tracking</h1>
          <p className="text-gray-600">Track your order in real-time with live GPS updates</p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Live Map & Tracking */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-2"
          >
            <Card className="h-full">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-blue-500" />
                    Live Tracking
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowSettings(!showSettings)}
                  >
                    <Settings className="h-4 w-4 mr-1" />
                    Settings
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {/* Map Placeholder */}
                <div className="relative h-96 bg-gray-100 rounded-t-lg overflow-hidden">
                  <img 
                    src="https://api.mapbox.com/styles/v1/mapbox/streets-v11/static/pin-l+19.0760,72.8777,15,0/600x400?access_token=pk.eyJ1IjoiZXhjZXJnb2ciLCJhIjoiYjU5ZjFhYzVhZGQ3ZjJhNzVjZTc5YmQ4NmYzZmJlIn0iOjE2ODQ2OTY5fQ.YourTokenHere"
                    alt="Live Map"
                    className="w-full h-full object-cover"
                  />
                  
                  {/* Delivery Partner Marker */}
                  {deliveryPartner && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
                    >
                      <div className="relative">
                        <div className="absolute inset-0 bg-blue-500 rounded-full animate-ping opacity-75"></div>
                        <div className="relative bg-blue-500 rounded-full p-2">
                          <Navigation className="h-6 w-6 text-white" />
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* Route Line Animation */}
                  <svg className="absolute inset-0 w-full h-full pointer-events-none">
                    <motion.path
                      d="M 100 200 Q 200 150 300 200"
                      stroke="#3B82F6"
                      strokeWidth="3"
                      fill="none"
                      strokeDasharray="5,5"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    />
                  </svg>
                </div>

                {/* Delivery Partner Info */}
                {deliveryPartner && (
                  <div className="p-6 border-t">
                    <div className="flex items-center gap-4 mb-4">
                      <img 
                        src={deliveryPartner.photo} 
                        alt={deliveryPartner.name}
                        className="w-16 h-16 rounded-full object-cover border-2 border-white shadow-md"
                      />
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg text-gray-900">{deliveryPartner.name}</h3>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <div className="flex items-center gap-1">
                            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                            <span>{deliveryPartner.rating}</span>
                          </div>
                          <span>•</span>
                          <span>{deliveryPartner.vehicle}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-green-600">{deliveryPartner.estimatedArrival}</div>
                        <div className="text-sm text-gray-500">ETA</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                      <Button className="flex items-center gap-2" variant="outline">
                        <Phone className="h-4 w-4" />
                        Call
                      </Button>
                      <Button className="flex items-center gap-2" variant="outline">
                        <MessageSquare className="h-4 w-4" />
                        Message
                      </Button>
                      <Button className="flex items-center gap-2 bg-blue-500 hover:bg-blue-600">
                        <Navigation className="h-4 w-4" />
                        Track Live
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Notifications Panel */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-4"
          >
            {/* Notification Settings */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="h-5 w-5 text-purple-500" />
                  Push Notifications
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {Object.entries(notificationSettings).map(([key, value]) => (
                  <div key={key} className="flex items-center justify-between">
                    <label className="text-sm font-medium text-gray-700 capitalize">
                      {key.replace(/([A-Z])/g, ' $1').toLowerCase()}
                    </label>
                    <button
                      onClick={() => updateNotificationSetting(key as keyof NotificationSettings, !value)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        value ? 'bg-blue-500' : 'bg-gray-200'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          value ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Recent Notifications */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 text-orange-500" />
                  Recent Updates
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="text-center py-8">
                      <Bell className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                      <p className="text-gray-500">No notifications yet</p>
                    </div>
                  ) : (
                    notifications.map((notification, index) => {
                      const StatusIcon = getStatusIcon(notification.status);
                      return (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="flex items-start gap-3 p-3 rounded-lg border"
                        >
                          <div className={`p-2 rounded-full ${getStatusColor(notification.status)}`}>
                            <StatusIcon className="h-4 w-4" />
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium text-gray-900">{notification.message}</p>
                            <p className="text-xs text-gray-500">{notification.time}</p>
                          </div>
                        </motion.div>
                      );
                    })
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Order Status Timeline */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-8"
        >
          <Card>
            <CardHeader>
              <CardTitle>Order Status Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="relative">
                <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200"></div>
                <div className="space-y-6">
                  {[
                    { status: 'preparing', label: 'Order Preparing', time: '2:30 PM', completed: true },
                    { status: 'ready', label: 'Ready for Pickup', time: '2:45 PM', completed: true },
                    { status: 'picked_up', label: 'Picked Up', time: '2:50 PM', completed: true },
                    { status: 'on_the_way', label: 'On the Way', time: '2:55 PM', completed: true },
                    { status: 'arrived', label: 'Arrived', time: '3:15 PM', completed: false }
                  ].map((step, index) => {
                    const StatusIcon = getStatusIcon(step.status);
                    return (
                      <div key={index} className="flex items-center gap-4">
                        <div className="relative">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            step.completed ? 'bg-green-500' : 'bg-gray-300'
                          }`}>
                            <StatusIcon className="h-4 w-4 text-white" />
                          </div>
                          {index < 4 && (
                            <div className={`absolute top-8 left-4 w-0.5 h-6 ${
                              step.completed ? 'bg-green-500' : 'bg-gray-300'
                            }`}></div>
                          )}
                        </div>
                        <div className="flex-1">
                          <p className={`font-medium ${step.completed ? 'text-gray-900' : 'text-gray-400'}`}>
                            {step.label}
                          </p>
                          <p className="text-sm text-gray-500">{step.time}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
};

export default LiveTracking;
