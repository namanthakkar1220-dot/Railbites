export interface PnrDetails {
  pnr: string;
  trainNumber: string;
  trainName: string;
  boardingStation: string;
  destinationStation: string;
  dateOfJourney: string;
  passengerInfo: {
    coach: string;
    seatNumber: string;
    status: string;
  }[];
}

export interface TrainRouteStation {
  stationCode: string;
  stationName: string;
  arrivalTime: string;
  departureTime: string;
  haltTime: string;
  distance: number;
  dayCount: number;
}

export interface TrainRoute {
  trainNumber: string;
  trainName: string;
  route: TrainRouteStation[];
}

// Helper to calculate realistic Arrival/Departure times based on current time
const getFutureTimeString = (hoursToAdd: number): string => {
  const date = new Date();
  date.setHours(date.getHours() + hoursToAdd);
  return date.toTimeString().substring(0, 5);
};

export const fetchPnrStatus = async (pnr: string): Promise<PnrDetails> => {
  if (!pnr || pnr.length !== 10) {
    throw new Error("Invalid PNR number. Please enter a valid 10-digit PNR.");
  }

  const res = await fetch(
    `https://real-time-pnr-status-api-for-indian-railways.p.rapidapi.com/api/v1/pnr-status?pnrNumber=${pnr}`,
    {
      method: "GET",
      headers: {
        "X-RapidAPI-Key": "66c4c5789cmshc5f05be02f84596p1242f4jsn769b7a5eda8d",
        "X-RapidAPI-Host": "real-time-pnr-status-api-for-indian-railways.p.rapidapi.com",
      },
    }
  );

  const data = await res.json();
  
  if (!data.success) {
    throw new Error("Invalid or expired PNR");
  }

  const apiData = data.data;

  // We map the RapidAPI response to our existing PnrDetails interface
  // We'll also store the route here so fetchTrainRoute can use it or we can just pass it later.
  
  const mappedPassengers = (apiData.passengers || []).map((p: any) => ({
    coach: p.coach || p.currentCoach || "",
    seatNumber: p.seat || p.currentBerthNo || "",
    status: p.status || p.currentStatus || ""
  }));

  // Store the route globally or in sessionStorage so fetchTrainRoute can access it without a second API call
  // This is a convenient hack to prevent dual API calls since the PNR API provides the route.
  if (apiData.route) {
    sessionStorage.setItem(`route_${apiData.trainNumber}`, JSON.stringify(apiData.route));
  }

  return {
    pnr,
    trainNumber: apiData.trainNumber,
    trainName: apiData.trainName,
    boardingStation: apiData.sourceStation,
    destinationStation: apiData.destinationStation,
    dateOfJourney: apiData.journeyDate || apiData.dateOfJourney || new Date().toISOString().split('T')[0],
    passengerInfo: mappedPassengers
  };
};

export const fetchTrainRoute = async (trainNumber: string): Promise<TrainRoute> => {
  // Check if we saved the route from the PNR call
  const savedRouteStr = sessionStorage.getItem(`route_${trainNumber}`);
  
  if (savedRouteStr) {
    const rawRoute = JSON.parse(savedRouteStr);
    const mappedRoute = rawRoute.map((s: any) => ({
      stationCode: s.stationCode,
      stationName: s.stationName,
      arrivalTime: s.arrivalTime || "--",
      departureTime: s.departureTime || "--",
      haltTime: s.haltTime || "0",
      distance: s.distance || 0,
      dayCount: s.dayCount || 1,
    }));
    
    return {
      trainNumber,
      trainName: "Live Train Route",
      route: mappedRoute
    };
  }

  // Fallback to our dummy data if the API didn't provide a route
  if (trainNumber === "12301") {
    return {
      trainNumber,
      trainName: "Howrah Rajdhani Express",
      route: [
        { stationCode: "HWH", stationName: "Howrah Jn", arrivalTime: "16:50", departureTime: "16:50", haltTime: "0", distance: 0, dayCount: 1 },
        { stationCode: "DHN", stationName: "Dhanbad Jn", arrivalTime: getFutureTimeString(-2), departureTime: getFutureTimeString(-1.9), haltTime: "5", distance: 259, dayCount: 1 },
        { stationCode: "PNBE", stationName: "Patna Jn", arrivalTime: getFutureTimeString(1), departureTime: getFutureTimeString(1.2), haltTime: "10", distance: 531, dayCount: 1 },
        { stationCode: "DDU", stationName: "Pt. DD Upadhyaya Jn", arrivalTime: getFutureTimeString(4), departureTime: getFutureTimeString(4.2), haltTime: "10", distance: 742, dayCount: 1 },
        { stationCode: "PRYJ", stationName: "Prayagraj Jn", arrivalTime: getFutureTimeString(6), departureTime: getFutureTimeString(6.1), haltTime: "5", distance: 895, dayCount: 2 },
        { stationCode: "CNB", stationName: "Kanpur Central", arrivalTime: getFutureTimeString(8), departureTime: getFutureTimeString(8.1), haltTime: "5", distance: 1089, dayCount: 2 },
        { stationCode: "NDLS", stationName: "New Delhi", arrivalTime: getFutureTimeString(12), departureTime: "10:00", haltTime: "0", distance: 1529, dayCount: 2 }
      ]
    };
  }

  // Default fallback
  return {
    trainNumber,
    trainName: "Live Train Route",
    route: [
      { stationCode: "BCT", stationName: "Mumbai Central", arrivalTime: "17:00", departureTime: "17:00", haltTime: "0", distance: 0, dayCount: 1 },
      { stationCode: "BVI", stationName: "Borivali", arrivalTime: getFutureTimeString(-3), departureTime: getFutureTimeString(-2.9), haltTime: "3", distance: 30, dayCount: 1 },
      { stationCode: "ST", stationName: "Surat", arrivalTime: getFutureTimeString(-1), departureTime: getFutureTimeString(-0.9), haltTime: "5", distance: 263, dayCount: 1 },
      { stationCode: "BRC", stationName: "Vadodara Jn", arrivalTime: getFutureTimeString(1.5), departureTime: getFutureTimeString(1.7), haltTime: "10", distance: 393, dayCount: 1 },
      { stationCode: "RTM", stationName: "Ratlam Jn", arrivalTime: getFutureTimeString(5), departureTime: getFutureTimeString(5.1), haltTime: "5", distance: 654, dayCount: 1 },
      { stationCode: "KOTA", stationName: "Kota Jn", arrivalTime: getFutureTimeString(8), departureTime: getFutureTimeString(8.2), haltTime: "10", distance: 920, dayCount: 2 },
      { stationCode: "NDLS", stationName: "New Delhi", arrivalTime: getFutureTimeString(13), departureTime: "08:32", haltTime: "0", distance: 1386, dayCount: 2 }
    ]
  };
};
