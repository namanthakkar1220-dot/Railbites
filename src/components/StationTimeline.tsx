import { TrainRouteStation } from "../api/railwayApi";
import { foodStations } from "../data/foodStations";
import { restaurants } from "../data/mockData";
import { CheckCircle2, Circle, Clock, MapPin, UtensilsCrossed, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

interface Props {
  stations: TrainRouteStation[];
}

export default function StationTimeline({ stations }: Props) {
  const navigate = useNavigate();

  // Highlight logic: find the "next upcoming food station"
  // For the mock, let's just assume the 3rd or 4th station is "upcoming" loosely based on time
  const now = new Date();
  const currentHours = now.getHours();
  const currentMinutes = now.getMinutes();
  const currentTimeVal = currentHours * 60 + currentMinutes;

  let upcomingStationIdx = -1;

  for (let i = 0; i < stations.length; i++) {
    const s = stations[i];
    const [arrH, arrM] = s.arrivalTime.split(':').map(Number);
    const arrTimeVal = arrH * 60 + arrM;
    // VERY simplistic "upcoming" check for demonstration
    if (arrTimeVal > currentTimeVal && foodStations[s.stationCode]) {
      upcomingStationIdx = i;
      break;
    }
  }

  // If no upcoming found by time, just pick the first food station encountered
  if (upcomingStationIdx === -1) {
    upcomingStationIdx = stations.findIndex(s => foodStations[s.stationCode]);
  }

  return (
    <div className="relative pl-6 py-4 space-y-8">
      {/* Vertical line connecting timeline nodes */}
      <div className="absolute left-[27px] top-8 bottom-8 w-0.5 bg-border -z-10" />

      {stations.map((station, index) => {
        const isFoodAvailable = !!foodStations[station.stationCode];
        const isUpcoming = index === upcomingStationIdx;

        return (
          <div key={station.stationCode} className="relative flex items-start gap-6 group">
            
            {/* Timeline Dot */}
            <div className={`mt-1 bg-background z-10 flex-shrink-0 rounded-full ${isUpcoming ? 'ring-4 ring-primary/20' : ''}`}>
              {isUpcoming ? (
                <CheckCircle2 className="h-5 w-5 text-primary fill-primary/20" />
              ) : isFoodAvailable ? (
                <Circle className="h-4 w-4 text-primary fill-primary/10 mt-0.5 ml-0.5" />
              ) : (
                <Circle className="h-4 w-4 text-muted-foreground mt-0.5 ml-0.5" />
              )}
            </div>

            {/* Content Box */}
            <div className={`flex-1 rounded-xl p-5 border transition-all ${
              isUpcoming 
                ? 'bg-card border-primary shadow-md ring-1 ring-primary/50' 
                : 'bg-card/50 border-border hover:bg-card hover:shadow-sm'
            }`}>
              
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                
                {/* Station Info */}
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className={`font-semibold text-lg ${isUpcoming || isFoodAvailable ? 'text-foreground' : 'text-muted-foreground'}`}>
                      {station.stationName}
                    </h3>
                    <span className="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded font-mono">
                      {station.stationCode}
                    </span>
                    {isUpcoming && (
                      <span className="text-xs bg-primary/10 text-primary font-medium px-2 py-0.5 rounded-full flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        Next Food Stop
                      </span>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-4 text-sm text-muted-foreground mt-2">
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      Arr: <span className="font-medium text-foreground">{station.arrivalTime}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      Dist: {station.distance} km
                    </div>
                  </div>
                </div>

                {/* Food Delivery Action */}
                {isFoodAvailable && (() => {
                  const localVendors = restaurants.filter(r => {
                    const dStation = r.deliveryStation.toLowerCase();
                    const stCode = station.stationCode.toLowerCase();
                    const stName = station.stationName.toLowerCase();
                    const firstWord = stName.split(' ')[0];
                    return dStation === stCode || dStation.includes(stCode) || dStation.includes(stName) || stName.includes(dStation) || dStation.includes(firstWord);
                  });
                  
                  const cuisines = Array.from(new Set(localVendors.map(v => v.cuisine))).slice(0, 3);

                  return (
                    <div className="sm:text-right border-t sm:border-t-0 pt-4 sm:pt-0 min-w-[180px]">
                      <div className="flex items-center sm:justify-end gap-1 text-success text-sm font-medium mb-1">
                        <UtensilsCrossed className="h-4 w-4" />
                        Food Delivery Available
                      </div>
                      <div className="text-xs text-muted-foreground sm:text-right mb-3">
                        {localVendors.length > 0 ? (
                          <>
                             <span className="font-semibold text-foreground mr-1">{localVendors.length} Restaurants.</span> 
                             {cuisines.join(', ')}
                          </>
                        ) : 'Various selections'}
                      </div>
                      <Button 
                        size="sm" 
                        variant={isUpcoming ? "default" : "outline"}
                        className={isUpcoming ? "w-full sm:w-auto shadow-sm" : "w-full sm:w-auto"}
                        onClick={() => navigate(`/restaurants?station=${station.stationCode}&name=${encodeURIComponent(station.stationName)}`)}
                      >
                        View Restaurants
                        <ChevronRight className="h-4 w-4 ml-1" />
                      </Button>
                    </div>
                  );
                })()}
              </div>
            </div>

          </div>
        );
      })}
    </div>
  );
}
