// Mock data for food delivery stations
export interface FoodStation {
  code: string;
  name: string;
  minDeliveryTime: number; // in minutes
  availableCategories: string[];
}

export const foodStations: Record<string, FoodStation> = {
  "NDLS": {
    code: "NDLS",
    name: "New Delhi",
    minDeliveryTime: 30,
    availableCategories: ["North Indian", "South Indian", "Fast Food", "Chinese", "Desserts", "Beverages"],
  },
  "CNB": {
    code: "CNB",
    name: "Kanpur Central",
    minDeliveryTime: 25,
    availableCategories: ["North Indian", "Street Food", "Beverages"],
  },
  "PRYJ": {
    code: "PRYJ",
    name: "Prayagraj Jn",
    minDeliveryTime: 20,
    availableCategories: ["North Indian", "Sweets"],
  },
  "DDU": {
    code: "DDU",
    name: "Pt. DD Upadhyaya Jn",
    minDeliveryTime: 35,
    availableCategories: ["North Indian", "Fast Food"],
  },
  "PNBE": {
    code: "PNBE",
    name: "Patna Jn",
    minDeliveryTime: 30,
    availableCategories: ["North Indian", "Bihari", "Chinese"],
  },
  "HWH": {
    code: "HWH",
    name: "Howrah Jn",
    minDeliveryTime: 40,
    availableCategories: ["Bengali", "Sweets", "Fast Food", "Chinese", "South Indian"],
  },
  "BCT": {
    code: "BCT",
    name: "Mumbai Central",
    minDeliveryTime: 30,
    availableCategories: ["Maharashtrian", "Street Food", "North Indian", "Continental"],
  },
  "BRC": {
    code: "BRC",
    name: "Vadodara Jn",
    minDeliveryTime: 25,
    availableCategories: ["Gujarati", "Fast Food", "Beverages"],
  },
  "RTM": {
    code: "RTM",
    name: "Ratlam Jn",
    minDeliveryTime: 20,
    availableCategories: ["Street Food", "North Indian", "Sweets"],
  },
  "KOTA": {
    code: "KOTA",
    name: "Kota Jn",
    minDeliveryTime: 25,
    availableCategories: ["North Indian", "Rajasthani"],
  },
  "SWM": {
    code: "SWM",
    name: "Sawai Madhopur",
    minDeliveryTime: 20,
    availableCategories: ["Rajasthani", "Beverages"],
  },
  "MTJ": {
    code: "MTJ",
    name: "Mathura Jn",
    minDeliveryTime: 25,
    availableCategories: ["North Indian", "Sweets", "Street Food"],
  }
};
