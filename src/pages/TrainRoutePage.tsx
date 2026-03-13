import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { fetchTrainRoute, TrainRoute } from "../api/railwayApi";
import StationTimeline from "../components/StationTimeline";
import { Train, ArrowLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function TrainRoutePage() {
  const [searchParams] = useSearchParams();
  const trainNumber = searchParams.get("train");
  const navigate = useNavigate();
  
  const [routeData, setRouteData] = useState<TrainRoute | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (trainNumber) {
      loadRoute();
    } else {
      setIsLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trainNumber]);

  const loadRoute = async () => {
    setIsLoading(true);
    try {
      const data = await fetchTrainRoute(trainNumber!);
      setRouteData(data);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  if (!trainNumber) {
    return (
      <div className="container mx-auto py-12 text-center">
        <h2 className="text-xl font-semibold mb-4">No train specified</h2>
        <Button onClick={() => navigate("/dashboard")}>Go to Dashboard</Button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center text-muted-foreground">
        <Loader2 className="h-8 w-8 animate-spin mb-4 text-primary" />
        <p>Loading train route...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/20 pb-16">
      {/* Header */}
      <div className="bg-card border-b sticky top-16 z-40 shadow-sm">
        <div className="container mx-auto max-w-3xl px-4 py-4">
          <Button variant="ghost" size="sm" className="mb-2 -ml-2 text-muted-foreground" onClick={() => navigate("/dashboard")}>
            <ArrowLeft className="h-4 w-4 mr-1" /> Back to Dashboard
          </Button>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-primary/10 p-2.5 rounded-lg">
                <Train className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-xl md:text-2xl font-bold">{routeData?.trainName}</h1>
                <p className="text-sm font-medium text-muted-foreground">Train No. {routeData?.trainNumber}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Timeline Content */}
      <div className="container mx-auto max-w-3xl px-4 mt-8">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">Select Station for Food Delivery</h2>
        </div>

        {routeData && <StationTimeline stations={routeData.route} />}
      </div>
    </div>
  );
}
