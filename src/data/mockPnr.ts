export interface PnrDetails {
  pnr: string;
  trainNumber: string;
  trainName: string;
  from: { station: string; code: string; departure: string };
  to: { station: string; code: string; arrival: string };
  journeyDate: string;
  boardingStation: string;
  passengers: { name: string; age: number; gender: string; coach: string; seat: string; status: string }[];
  route: { station: string; code: string; arrival: string; departure: string; day: number }[];
}

const mockTrains = [
  {
    trainNumber: '12301',
    trainName: 'Rajdhani Express',
    from: { station: 'New Delhi', code: 'NDLS', departure: '16:55' },
    to: { station: 'Howrah Junction', code: 'HWH', arrival: '09:55' },
    route: [
      { station: 'New Delhi', code: 'NDLS', arrival: '--', departure: '16:55', day: 1 },
      { station: 'Kanpur Central', code: 'CNB', arrival: '21:30', departure: '21:35', day: 1 },
      { station: 'Allahabad Junction', code: 'ALD', arrival: '23:50', departure: '23:55', day: 1 },
      { station: 'Mughal Sarai', code: 'MGS', arrival: '01:20', departure: '01:25', day: 2 },
      { station: 'Gaya Junction', code: 'GAYA', arrival: '04:00', departure: '04:02', day: 2 },
      { station: 'Dhanbad Junction', code: 'DHN', arrival: '06:15', departure: '06:17', day: 2 },
      { station: 'Howrah Junction', code: 'HWH', arrival: '09:55', departure: '--', day: 2 },
    ],
  },
  {
    trainNumber: '12951',
    trainName: 'Mumbai Rajdhani',
    from: { station: 'Mumbai Central', code: 'BCT', departure: '17:00' },
    to: { station: 'New Delhi', code: 'NDLS', arrival: '08:35' },
    route: [
      { station: 'Mumbai Central', code: 'BCT', arrival: '--', departure: '17:00', day: 1 },
      { station: 'Surat', code: 'ST', arrival: '20:18', departure: '20:20', day: 1 },
      { station: 'Vadodara Junction', code: 'BRC', arrival: '21:45', departure: '21:50', day: 1 },
      { station: 'Ratlam Junction', code: 'RTM', arrival: '00:45', departure: '00:50', day: 2 },
      { station: 'Kota Junction', code: 'KOTA', arrival: '03:30', departure: '03:35', day: 2 },
      { station: 'New Delhi', code: 'NDLS', arrival: '08:35', departure: '--', day: 2 },
    ],
  },
  {
    trainNumber: '12259',
    trainName: 'Sealdah Duronto',
    from: { station: 'Sealdah', code: 'SDAH', departure: '20:10' },
    to: { station: 'New Delhi', code: 'NDLS', arrival: '12:25' },
    route: [
      { station: 'Sealdah', code: 'SDAH', arrival: '--', departure: '20:10', day: 1 },
      { station: 'Asansol Junction', code: 'ASN', arrival: '23:10', departure: '23:12', day: 1 },
      { station: 'Gaya Junction', code: 'GAYA', arrival: '01:55', departure: '01:57', day: 2 },
      { station: 'Mughal Sarai', code: 'MGS', arrival: '04:05', departure: '04:10', day: 2 },
      { station: 'Kanpur Central', code: 'CNB', arrival: '08:00', departure: '08:05', day: 2 },
      { station: 'New Delhi', code: 'NDLS', arrival: '12:25', departure: '--', day: 2 },
    ],
  },
];

const coaches = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'B1', 'B2', 'B3', 'A1', 'A2'];
const firstNames = ['Rahul', 'Priya', 'Amit', 'Neha', 'Suresh', 'Anjali', 'Vikram', 'Meera', 'Ravi', 'Pooja'];
const lastNames = ['Sharma', 'Verma', 'Singh', 'Patel', 'Gupta', 'Kumar', 'Joshi', 'Reddy', 'Nair', 'Das'];

function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return s / 2147483647;
  };
}

export function lookupPnr(pnr: string): PnrDetails | null {
  if (!/^\d{10}$/.test(pnr)) return null;

  const seed = parseInt(pnr.slice(0, 8));
  const rand = seededRandom(seed);

  const train = mockTrains[Math.floor(rand() * mockTrains.length)];
  const coach = coaches[Math.floor(rand() * coaches.length)];
  const seatNum = Math.floor(rand() * 72) + 1;
  const paxCount = Math.floor(rand() * 3) + 1;

  const today = new Date();
  today.setDate(today.getDate() + Math.floor(rand() * 5));
  const journeyDate = today.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

  const passengers = Array.from({ length: paxCount }, (_, i) => ({
    name: `${firstNames[Math.floor(rand() * firstNames.length)]} ${lastNames[Math.floor(rand() * lastNames.length)]}`,
    age: Math.floor(rand() * 50) + 18,
    gender: rand() > 0.5 ? 'M' : 'F',
    coach,
    seat: `${seatNum + i}`,
    status: 'CNF',
  }));

  return {
    pnr,
    trainNumber: train.trainNumber,
    trainName: train.trainName,
    from: train.from,
    to: train.to,
    journeyDate,
    boardingStation: train.from.station,
    passengers,
    route: train.route,
  };
}
