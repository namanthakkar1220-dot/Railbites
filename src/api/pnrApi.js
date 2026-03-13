export const getPNRStatus = async (pnr) => {
  try {
    const res = await fetch(`http://localhost:5000/api/pnr/${pnr}`);
    if (!res.ok) throw new Error('API failed');
    return await res.json();
  } catch (error) {
    console.error("Error fetching PNR from backend:", error);
    throw new Error('Failed to fetch PNR status from backend API');
  }
};
