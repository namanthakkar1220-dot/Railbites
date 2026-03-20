import { useState } from 'react';
import { MapPin, Clock, DollarSign, Star } from 'lucide-react';
import { motion } from 'framer-motion';

interface ETAData {
  estimatedTime: number; // minutes
  actualTime?: number; // minutes
  distance: number; // kilometers
  trafficCondition: 'light' | 'moderate' | 'heavy';
  confidence: number; // 0-100
  lastUpdated: string;
}

interface ETACalculatorProps {
  currentLocation?: {
    lat: number;
    lng: number;
  };
  destinationLocation: {
    lat: number;
    lng: number;
    address: string;
  };
  deliveryPartnerLocation?: {
    lat: number;
    lng: number;
  };
}

const ETACalculator = ({ 
  currentLocation, 
  destinationLocation, 
  deliveryPartnerLocation 
}: ETACalculatorProps) => {
  const [etaData, setEtaData] = useState<ETAData | null>(null);
  const [calculating, setCalculating] = useState(false);

  const calculateETA = async () => {
    setCalculating(true);
    
    try {
      // Simulate ETA calculation - replace with actual routing API
      const baseSpeed = 40; // km/h average delivery speed
      const trafficMultiplier = {
        light: 1.0,
        moderate: 1.3,
        heavy: 1.8
      };
      
      const trafficCondition = ['light', 'moderate', 'heavy'][Math.floor(Math.random() * 3)] as any;
      const multiplier = trafficMultiplier[trafficCondition];
      
      let distance = 0;
      let estimatedTime = 0;
      
      if (deliveryPartnerLocation && currentLocation) {
        // Calculate distance from delivery partner to destination
        distance = calculateDistance(
          deliveryPartnerLocation.lat,
          deliveryPartnerLocation.lng,
          destinationLocation.lat,
          destinationLocation.lng
        );
        estimatedTime = (distance / baseSpeed) * multiplier * 60; // Convert to minutes
      } else if (currentLocation) {
        // Calculate distance from current location to destination
        distance = calculateDistance(
          currentLocation.lat,
          currentLocation.lng,
          destinationLocation.lat,
          destinationLocation.lng
        );
        estimatedTime = (distance / baseSpeed) * multiplier * 60;
      }
      
      const confidence = Math.max(60, 95 - (trafficCondition === 'heavy' ? 20 : trafficCondition === 'moderate' ? 10 : 0));
      
      const newETAData: ETAData = {
        estimatedTime: Math.round(estimatedTime),
        actualTime: Math.round(estimatedTime * (0.9 + Math.random() * 0.2)), // Simulate variation
        distance: Math.round(distance * 100) / 100,
        trafficCondition,
        confidence,
        lastUpdated: new Date().toISOString()
      };
      
      setEtaData(newETAData);
      
    } catch (error) {
      console.error('ETA calculation failed:', error);
    } finally {
      setCalculating(false);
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

  const getTrafficColor = (condition: string) => {
    switch (condition) {
      case 'light': return 'text-green-600 bg-green-50';
      case 'moderate': return 'text-yellow-600 bg-yellow-50';
      case 'heavy': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getTrafficIcon = (condition: string) => {
    switch (condition) {
      case 'light': return '🟢';
      case 'moderate': return '🟡';
      case 'heavy': return '🔴';
      default: return '⚪';
    }
  };

  const formatTime = (minutes: number) => {
    if (minutes < 60) {
      return `${minutes} min`;
    } else {
      const hours = Math.floor(minutes / 60);
      const mins = minutes % 60;
      return `${hours}h ${mins}m`;
    }
  };

  return (
    <div className="bg-white rounded-xl border p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-foreground">ETA Calculator</h2>
        <button
          onClick={calculateETA}
          disabled={calculating}
          className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          {calculating ? 'Calculating...' : 'Calculate ETA'}
        </button>
      </div>

      {etaData ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          {/* Main ETA Display */}
          <div className="bg-gradient-to-r from-primary/10 to-primary/5 rounded-lg p-6 text-center">
            <div className="text-3xl font-bold text-primary mb-2">
              {formatTime(etaData.estimatedTime)}
            </div>
            <p className="text-sm text-muted-foreground">Estimated Arrival Time</p>
            {etaData.actualTime && (
              <p className="text-xs text-muted-foreground mt-1">
                (Actual: {formatTime(etaData.actualTime)})
              </p>
            )}
          </div>

          {/* Traffic Condition */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Traffic Condition</p>
              <div className="flex items-center space-x-2 mt-1">
                <span className="text-lg">{getTrafficIcon(etaData.trafficCondition)}</span>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTrafficColor(etaData.trafficCondition)}`}>
                  {etaData.trafficCondition.charAt(0).toUpperCase() + etaData.trafficCondition.slice(1)}
                </span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Confidence</p>
              <p className="text-lg font-semibold text-foreground">{etaData.confidence}%</p>
            </div>
          </div>

          {/* Distance and Speed */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center space-x-2 text-muted-foreground mb-1">
                <MapPin className="w-4 h-4" />
                <span className="text-sm">Distance</span>
              </div>
              <p className="text-xl font-semibold text-foreground">
                {etaData.distance} km
              </p>
            </div>
            
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center space-x-2 text-muted-foreground mb-1">
                <Clock className="w-4 h-4" />
                <span className="text-sm">Avg Speed</span>
              </div>
              <p className="text-xl font-semibold text-foreground">
                {Math.round((etaData.distance / etaData.estimatedTime) * 60)} km/h
              </p>
            </div>
          </div>

          {/* Last Updated */}
          <div className="text-center text-xs text-muted-foreground">
            Last updated: {new Date(etaData.lastUpdated).toLocaleString()}
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-gray-200 rounded-full h-2">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${etaData.confidence}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="bg-primary h-2 rounded-full"
            />
          </div>
        </motion.div>
      ) : (
        <div className="text-center py-8">
          <MapPin className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">ETA Calculator</h3>
          <p className="text-muted-foreground mb-4">
            Calculate estimated arrival time based on current location and traffic conditions
          </p>
          <div className="text-sm text-muted-foreground space-y-1">
            <p>• Real-time traffic analysis</p>
            <p>• Distance-based calculations</p>
            <p>• Confidence scoring system</p>
            <p>• Multiple route optimization</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ETACalculator;
