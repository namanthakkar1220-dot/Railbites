import { useEffect, useState } from "react";

const StationRestaurants = ({ station }: { station: string }) => {
  const [restaurants, setRestaurants] = useState<any[]>([]);

  useEffect(() => {
    fetchRestaurants();
  }, [station]);

  const fetchRestaurants = async () => {
    try {
      // 🔥 Replace with your real restaurant API
      const res = await fetch(`YOUR_RESTAURANT_API?station=${station}`);
      const data = await res.json();

      // fallback if API not ready
      setRestaurants(
        data || [
          { name: "Domino's", time: "10 mins" },
          { name: "Biryani Hub", time: "8 mins" },
          { name: "Railway Cafe", time: "5 mins" }
        ]
      );
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div>
      <h2>🍴 Restaurants near {station}</h2>

      {restaurants.map((r, i) => (
        <div key={i}>
          <p>{r.name} - {r.time}</p>
        </div>
      ))}
    </div>
  );
};

export default StationRestaurants;