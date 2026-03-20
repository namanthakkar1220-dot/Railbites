import { useState, useEffect, useRef } from 'react';
import { Bell, Mail, Smartphone, CheckCircle, AlertCircle, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

interface Notification {
  id: string;
  type: 'order' | 'delivery' | 'promotion' | 'system';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  action?: {
    label: string;
    url: string;
  };
}

interface NotificationSystemProps {
  userId?: string;
}

const NotificationSystem = ({ userId }: NotificationSystemProps) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showSettings, setShowSettings] = useState(false);
  const [settings, setSettings] = useState({
    push: true,
    sms: true,
    email: true,
    inApp: true
  });
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Request notification permission
  useEffect(() => {
    if ('Notification' in window) {
      setPermission(Notification.permission);
    }
  }, []);

  // Simulate receiving notifications
  useEffect(() => {
    const generateNotification = () => {
      const newNotification: Notification = {
        id: Date.now().toString(),
        type: ['order', 'delivery', 'promotion', 'system'][Math.floor(Math.random() * 4)] as any,
        title: generateNotificationTitle(),
        message: generateNotificationMessage(),
        timestamp: new Date().toISOString(),
        read: false
      };

      setNotifications(prev => [newNotification, ...prev.slice(0, 49)]); // Keep last 50

      // Send actual notifications based on settings
      if (settings.push && permission === 'granted') {
        sendBrowserNotification(newNotification);
      }
      
      if (settings.sms) {
        sendSMSNotification(newNotification);
      }
      
      if (settings.email) {
        sendEmailNotification(newNotification);
      }
      
      if (settings.inApp) {
        toast(newNotification.title, {
          description: newNotification.message,
          action: newNotification.action ? {
            label: newNotification.action.label,
            onClick: () => window.location.href = newNotification.action.url
          } : undefined
        });
      }
    };

    // Generate notification every 30 seconds for demo
    intervalRef.current = setInterval(generateNotification, 30000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [settings, permission]);

  const generateNotificationTitle = () => {
    const titles = [
      'Order Confirmed!',
      'Order Picked Up',
      'Order on the Way',
      'Order Delivered',
      'Special Offer - 20% Off',
      'New Restaurant Added',
      'Payment Successful',
      'Refund Processed'
    ];
    return titles[Math.floor(Math.random() * titles.length)];
  };

  const generateNotificationMessage = () => {
    const messages = [
      'Your order has been confirmed and is being prepared',
      'Delivery partner has picked up your order',
      'Your order is on the way and will arrive soon',
      'Order delivered successfully! Enjoy your meal',
      'Get 20% off on your next order with code RAIL20',
      'New restaurant added near your station',
      'Payment of ₹450 processed successfully',
      'Refund of ₹200 has been processed to your account'
    ];
    return messages[Math.floor(Math.random() * messages.length)];
  };

  const sendBrowserNotification = (notification: Notification) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(notification.title, {
        body: notification.message,
        icon: '/favicon.svg',
        tag: notification.id
      });
    }
  };

  const sendSMSNotification = async (notification: Notification) => {
    try {
      // Simulate SMS API call
      console.log('SMS Notification:', notification);
      // In production, this would call your SMS API
      // await fetch('/api/send-sms', { ... });
    } catch (error) {
      console.error('SMS notification failed:', error);
    }
  };

  const sendEmailNotification = async (notification: Notification) => {
    try {
      // Simulate Email API call
      console.log('Email Notification:', notification);
      // In production, this would call your Email API
      // await fetch('/api/send-email', { ... });
    } catch (error) {
      console.error('Email notification failed:', error);
    }
  };

  const requestNotificationPermission = async () => {
    if ('Notification' in window) {
      const result = await Notification.requestPermission();
      setPermission(result);
      if (result === 'granted') {
        toast.success('Push notifications enabled!');
      } else {
        toast.error('Push notifications disabled');
      }
    }
  };

  const markAsRead = (id: string) => {
    setNotifications(prev => 
      prev.map(notif => 
        notif.id === id ? { ...notif, read: true } : notif
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev => 
      prev.map(notif => ({ ...notif, read: true }))
    );
  };

  const deleteNotification = (id: string) => {
    setNotifications(prev => prev.filter(notif => notif.id !== id));
  };

  const clearAllNotifications = () => {
    setNotifications([]);
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'order': return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'delivery': return <Smartphone className="w-5 h-5 text-blue-500" />;
      case 'promotion': return <Mail className="w-5 h-5 text-purple-500" />;
      case 'system': return <Info className="w-5 h-5 text-gray-500" />;
      default: return <Bell className="w-5 h-5 text-gray-500" />;
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="max-w-4xl mx-auto p-4">
      {/* Header */}
      <div className="bg-white rounded-xl border p-6 mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Notifications</h1>
            <p className="text-sm text-muted-foreground">
              {unreadCount > 0 ? `${unreadCount} unread notifications` : 'All caught up!'}
            </p>
          </div>
          <div className="flex items-center space-x-2">
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity"
              >
                Mark All Read
              </button>
            )}
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="p-2 bg-muted rounded-lg hover:bg-muted/80 transition-colors"
            >
              <Bell className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Notification Settings */}
      <AnimatePresence>
        {showSettings && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-white rounded-xl border p-6 mb-6 overflow-hidden"
          >
            <h2 className="text-lg font-semibold mb-4">Notification Preferences</h2>
            
            {/* Push Notifications */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <Bell className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="font-medium text-foreground">Push Notifications</p>
                  <p className="text-sm text-muted-foreground">
                    Browser notifications when app is open
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                {permission === 'default' && (
                  <button
                    onClick={requestNotificationPermission}
                    className="px-3 py-1 bg-primary text-primary-foreground rounded text-sm hover:opacity-90 transition-opacity"
                  >
                    Enable
                  </button>
                )}
                {permission === 'granted' && (
                  <span className="text-sm text-green-600">Enabled</span>
                )}
                {permission === 'denied' && (
                  <span className="text-sm text-red-600">Blocked</span>
                )}
              </div>
            </div>

            {/* SMS Notifications */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <Smartphone className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="font-medium text-foreground">SMS Alerts</p>
                  <p className="text-sm text-muted-foreground">
                    Text messages for important updates
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSettings(prev => ({ ...prev, sms: !prev.sms }))}
                className={`w-12 h-6 rounded-full transition-colors ${
                  settings.sms ? 'bg-primary' : 'bg-gray-300'
                }`}
              >
                <div className={`w-5 h-5 bg-white rounded-full transition-transform ${
                  settings.sms ? 'translate-x-6' : 'translate-x-0.5'
                }`} />
              </button>
            </div>

            {/* Email Notifications */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <Mail className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="font-medium text-foreground">Email Confirmations</p>
                  <p className="text-sm text-muted-foreground">
                    Email receipts and order updates
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSettings(prev => ({ ...prev, email: !prev.email }))}
                className={`w-12 h-6 rounded-full transition-colors ${
                  settings.email ? 'bg-primary' : 'bg-gray-300'
                }`}
              >
                <div className={`w-5 h-5 bg-white rounded-full transition-transform ${
                  settings.email ? 'translate-x-6' : 'translate-x-0.5'
                }`} />
              </button>
            </div>

            {/* In-App Notifications */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Info className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="font-medium text-foreground">In-App Notifications</p>
                  <p className="text-sm text-muted-foreground">
                    Show notifications within the app
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSettings(prev => ({ ...prev, inApp: !prev.inApp }))}
                className={`w-12 h-6 rounded-full transition-colors ${
                  settings.inApp ? 'bg-primary' : 'bg-gray-300'
                }`}
              >
                <div className={`w-5 h-5 bg-white rounded-full transition-transform ${
                  settings.inApp ? 'translate-x-6' : 'translate-x-0.5'
                }`} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Notifications List */}
      <div className="space-y-3">
        {notifications.length === 0 ? (
          <div className="bg-white rounded-xl border p-12 text-center">
            <Bell className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">No Notifications</h3>
            <p className="text-muted-foreground">
              You're all caught up! New notifications will appear here.
            </p>
          </div>
        ) : (
          notifications.map((notification) => (
            <motion.div
              key={notification.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={`bg-white rounded-xl border p-4 cursor-pointer transition-all hover:shadow-md ${
                !notification.read ? 'border-primary/20 bg-primary/5' : ''
              }`}
              onClick={() => markAsRead(notification.id)}
            >
              <div className="flex items-start space-x-3">
                <div className="mt-1">
                  {getNotificationIcon(notification.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="font-medium text-foreground">{notification.title}</p>
                      <p className="text-sm text-muted-foreground mt-1">
                        {notification.message}
                      </p>
                      <p className="text-xs text-muted-foreground mt-2">
                        {new Date(notification.timestamp).toLocaleString()}
                      </p>
                      {notification.action && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            window.location.href = notification.action!.url;
                          }}
                          className="mt-2 text-sm text-primary hover:underline"
                        >
                          {notification.action.label} →
                        </button>
                      )}
                    </div>
                    <div className="flex items-center space-x-2 ml-4">
                      {!notification.read && (
                        <div className="w-2 h-2 bg-primary rounded-full"></div>
                      )}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteNotification(notification.id);
                        }}
                        className="text-muted-foreground hover:text-foreground transition-colors"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Clear All Button */}
      {notifications.length > 0 && (
        <div className="mt-6 text-center">
          <button
            onClick={clearAllNotifications}
            className="px-6 py-2 bg-muted text-muted-foreground rounded-lg hover:bg-muted/80 transition-colors"
          >
            Clear All Notifications
          </button>
        </div>
      )}
    </div>
  );
};

export default NotificationSystem;
