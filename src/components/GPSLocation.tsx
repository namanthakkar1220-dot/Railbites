import { useState, useEffect, useRef } from 'react';
import { toast } from 'sonner';

interface LocationData {
  lat: number;
  lng: number;
  accuracy: number;
  timestamp: number;
}

interface GPSLocationProps {
  onLocationUpdate?: (location: LocationData) => void;
  onError?: (error: string) => void;
}

const GPSLocation = ({ onLocationUpdate, onError }: GPSLocationProps) => {
  const [location, setLocation] = useState<LocationData | null>(null);
  const [loading, setLoading] = useState(false);
  const [watching, setWatching] = useState(false);
  const [permission, setPermission] = useState<'granted' | 'denied' | 'prompt'>('prompt');
  const watchIdRef = useRef<number | null>(null);

  useEffect(() => {
    // Check if geolocation is supported
    if (!navigator.geolocation) {
      const error = 'Geolocation is not supported by your browser';
      onError?.(error);
      toast.error(error);
      return;
    }

    // Check current permission status
    if ('permissions' in navigator) {
      navigator.permissions.query({ name: 'geolocation' }).then((result) => {
        setPermission(result.state as any);
      });
    }
  }, [onError]);

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      const error = 'Geolocation is not supported by your browser';
      onError?.(error);
      toast.error(error);
      return;
    }

    setLoading(true);
    
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const locationData: LocationData = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: position.timestamp
        };
        
        setLocation(locationData);
        onLocationUpdate?.(locationData);
        setLoading(false);
        
        toast.success('Location updated successfully');
      },
      (error) => {
        let errorMessage = 'Failed to get location';
        
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'Location permission denied. Please enable location access.';
            setPermission('denied');
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'Location information is unavailable.';
            break;
          case error.TIMEOUT:
            errorMessage = 'Location request timed out.';
            break;
          default:
            errorMessage = 'An unknown error occurred.';
            break;
        }
        
        onError?.(errorMessage);
        toast.error(errorMessage);
        setLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000 // 1 minute
      }
    );
  };

  const startWatching = () => {
    if (!navigator.geolocation || watching) return;

    setWatching(true);
    
    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        const locationData: LocationData = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: position.timestamp
        };
        
        setLocation(locationData);
        onLocationUpdate?.(locationData);
      },
      (error) => {
        let errorMessage = 'Failed to watch location';
        
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'Location permission denied. Please enable location access.';
            setPermission('denied');
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'Location information is unavailable.';
            break;
          case error.TIMEOUT:
            errorMessage = 'Location request timed out.';
            break;
        }
        
        onError?.(errorMessage);
        toast.error(errorMessage);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 5000 // 5 seconds
      }
    );
  };

  const stopWatching = () => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
      setWatching(false);
      toast.info('Location tracking stopped');
    }
  };

  const requestPermission = async () => {
    if ('permissions' in navigator) {
      try {
        const result = await navigator.permissions.query({ name: 'geolocation' });
        setPermission(result.state as any);
        if (result.state === 'granted') {
          getCurrentLocation();
        }
      } catch (error) {
        console.error('Permission request failed:', error);
        getCurrentLocation();
      }
    } else {
      getCurrentLocation();
    }
  };

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; // Earth's radius in kilometers
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // Distance in kilometers
  };

  return (
    <div className="bg-white rounded-xl border p-6">
      <h2 className="text-lg font-semibold mb-4">GPS Location</h2>
      
      {/* Permission Status */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <div className={`w-3 h-3 rounded-full ${
            permission === 'granted' ? 'bg-green-500' : 
            permission === 'denied' ? 'bg-red-500' : 'bg-yellow-500'
          }`} />
          <span className="text-sm text-muted-foreground">
            Permission: {permission === 'granted' ? 'Granted' : 
                         permission === 'denied' ? 'Denied' : 'Prompt'}
          </span>
        </div>
        
        {permission === 'prompt' && (
          <button
            onClick={requestPermission}
            className="px-3 py-1 bg-primary text-primary-foreground rounded text-sm hover:opacity-90 transition-opacity"
          >
            Enable Location
          </button>
        )}
      </div>

      {/* Current Location */}
      {location && (
        <div className="bg-gray-50 rounded-lg p-4 mb-4">
          <h3 className="font-medium text-foreground mb-2">Current Location</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">Latitude:</span>
              <span className="ml-2 font-mono text-foreground">{location.lat.toFixed(6)}</span>
            </div>
            <div>
              <span className="text-muted-foreground">Longitude:</span>
              <span className="ml-2 font-mono text-foreground">{location.lng.toFixed(6)}</span>
            </div>
            <div>
              <span className="text-muted-foreground">Accuracy:</span>
              <span className="ml-2 font-mono text-foreground">±{location.accuracy.toFixed(0)}m</span>
            </div>
            <div>
              <span className="text-muted-foreground">Updated:</span>
              <span className="ml-2 text-foreground">
                {new Date(location.timestamp).toLocaleTimeString()}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex space-x-2">
        <button
          onClick={getCurrentLocation}
          disabled={loading}
          className="flex-1 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          {loading ? 'Getting Location...' : 'Get Current Location'}
        </button>
        
        {!watching ? (
          <button
            onClick={startWatching}
            className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            Start Tracking
          </button>
        ) : (
          <button
            onClick={stopWatching}
            className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            Stop Tracking
          </button>
        )}
      </div>

      {/* Status */}
      {watching && (
        <div className="mt-4 flex items-center space-x-2 text-green-600">
          <div className="w-2 h-2 bg-green-600 rounded-full animate-pulse"></div>
          <span className="text-sm">Live tracking active</span>
        </div>
      )}

      {/* Instructions */}
      {!location && !loading && (
        <div className="mt-4 text-sm text-muted-foreground">
          <p>• Click "Get Current Location" to find your current position</p>
          <p>• Click "Start Tracking" for continuous location updates</p>
          <p>• Location accuracy depends on your device and GPS signal</p>
        </div>
      )}
    </div>
  );
};

export default GPSLocation;
