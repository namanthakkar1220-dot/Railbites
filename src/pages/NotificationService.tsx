import { useState, useEffect } from 'react';
import { Bell, BellOff, X, Check } from 'lucide-react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

interface Notification {
  id: string;
  title: string;
  body: string;
  type: 'order' | 'offer' | 'reminder' | 'promotion' | 'delivery';
  timestamp: Date;
  read: boolean;
  action?: {
    label: string;
    url: string;
  };
}

const NotificationService = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    // Check notification permission
    if ('Notification' in window) {
      setPermission(Notification.permission);
      
      // Request permission if not granted
      if (Notification.permission === 'default') {
        Notification.requestPermission().then(setPermission);
      }
    }

    // Load mock notifications
    const mockNotifications: Notification[] = [
      {
        id: '1',
        title: 'Order Update',
        body: 'Your order #ORD-2024-0314-1234 is being prepared',
        type: 'order',
        timestamp: new Date(Date.now() - 5 * 60 * 1000),
        read: false,
        action: { label: 'Track Order', url: '/track' }
      },
      {
        id: '2',
        title: 'Special Offer!',
        body: 'Get 30% off on your next order. Use code RAIL30',
        type: 'offer',
        timestamp: new Date(Date.now() - 15 * 60 * 1000),
        read: false,
        action: { label: 'Order Now', url: '/restaurants' }
      },
      {
        id: '3',
        title: 'Delivery Reminder',
        body: 'Your order will arrive in 25 minutes',
        type: 'delivery',
        timestamp: new Date(Date.now() - 2 * 60 * 1000),
        read: true
      }
    ];

    setNotifications(mockNotifications);
  }, []);

  const sendNotification = (title: string, body: string, type: string = 'order') => {
    if (!enabled || permission !== 'granted') return;

    const notification = new Notification(title, {
      body,
      icon: '/favicon.ico',
      badge: '/favicon.ico',
      tag: type,
      requireInteraction: false
    });

    // Add to notifications list
    const newNotification: Notification = {
      id: Date.now().toString(),
      title,
      body,
      type: type as any,
      timestamp: new Date(),
      read: false
    };

    setNotifications(prev => [newNotification, ...prev]);

    // Auto-close after 5 seconds
    setTimeout(() => {
      notification.close();
    }, 5000);

    return notification;
  };

  const markAsRead = (id: string) => {
    setNotifications(prev => 
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    );
  };

  const clearAll = () => {
    setNotifications([]);
  };

  const toggleNotifications = () => {
    setEnabled(!enabled);
    if (!enabled && permission === 'granted') {
      toast.success('Push notifications enabled');
    } else {
      toast.info('Push notifications disabled');
    }
  };

  const requestPermission = async () => {
    if ('Notification' in window) {
      const result = await Notification.requestPermission();
      setPermission(result);
      if (result === 'granted') {
        toast.success('Notification permission granted!');
        sendNotification('Notifications Enabled', 'You will receive order updates and offers');
      }
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'order': return '📦';
      case 'offer': return '🎉';
      case 'reminder': return '⏰';
      case 'promotion': return '🎁';
      case 'delivery': return '🚚';
      default: return '📢';
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'order': return 'border-blue-200 bg-blue-50';
      case 'offer': return 'border-green-200 bg-green-50';
      case 'reminder': return 'border-yellow-200 bg-yellow-50';
      case 'promotion': return 'border-purple-200 bg-purple-50';
      case 'delivery': return 'border-orange-200 bg-orange-50';
      default: return 'border-gray-200 bg-gray-50';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Push Notifications</h1>
          <p className="text-gray-600">Manage your notification preferences and view recent updates</p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Notification Settings */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {enabled ? <Bell className="h-5 w-5 text-green-500" /> : <BellOff className="h-5 w-5 text-gray-400" />}
                  Notification Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {permission === 'denied' ? (
                  <div className="text-center py-4">
                    <BellOff className="h-12 w-12 text-red-400 mx-auto mb-3" />
                    <p className="text-red-600 font-medium mb-3">Notifications Blocked</p>
                    <p className="text-sm text-gray-600 mb-4">
                      Please enable notifications in your browser settings
                    </p>
                    <Button onClick={requestPermission} className="w-full">
                      Request Permission
                    </Button>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-700">Push Notifications</span>
                      <button
                        onClick={toggleNotifications}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                          enabled ? 'bg-green-500' : 'bg-gray-200'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            enabled ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>

                    <div className="space-y-3 pt-3 border-t">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Order Updates</span>
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Special Offers</span>
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Delivery Alerts</span>
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Promotions</span>
                        <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
                      </div>
                    </div>

                    <Button 
                      onClick={() => sendNotification('Test Notification', 'This is a test notification from Railbites')}
                      className="w-full mt-4"
                      variant="outline"
                    >
                      Send Test Notification
                    </Button>
                  </>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Notifications List */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-2"
          >
            <Card className="h-full">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Bell className="h-5 w-5 text-blue-500" />
                    Recent Notifications
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={clearAll}
                    disabled={notifications.length === 0}
                  >
                    Clear All
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="text-center py-8">
                      <Bell className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                      <p className="text-gray-500">No notifications yet</p>
                      <p className="text-sm text-gray-400 mt-1">
                        Enable notifications to stay updated
                      </p>
                    </div>
                  ) : (
                    notifications.map((notification) => (
                      <motion.div
                        key={notification.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`p-4 rounded-lg border cursor-pointer transition-all ${
                          notification.read ? 'opacity-60' : 'hover:shadow-md'
                        } ${getNotificationColor(notification.type)}`}
                        onClick={() => markAsRead(notification.id)}
                      >
                        <div className="flex items-start gap-3">
                          <div className="text-2xl">
                            {getNotificationIcon(notification.type)}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-1">
                              <h4 className="font-semibold text-gray-900">{notification.title}</h4>
                              {!notification.read && (
                                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                              )}
                            </div>
                            <p className="text-sm text-gray-600 mb-2">{notification.body}</p>
                            <div className="flex items-center justify-between">
                              <span className="text-xs text-gray-400">
                                {notification.timestamp.toLocaleTimeString()}
                              </span>
                              {notification.action && (
                                <Button size="sm" variant="outline">
                                  {notification.action.label}
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default NotificationService;
