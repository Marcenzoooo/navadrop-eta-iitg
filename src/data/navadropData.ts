export type PageRoute =
  | 'predictor'
  | 'map'
  | 'squad'
  | 'analytics'
  | 'history'
  | 'architecture'
  | 'batch'
  | 'customer'
  | 'rider';

export type RestaurantKey = 'cafe' | 'biryani' | 'cloud' | 'bakery';
export type TimeOfDayKey = 'morning' | 'lunch' | 'evening' | 'night';
export type TrafficLevel = 'low' | 'moderate' | 'heavy';
export type WeatherLevel = 'clear' | 'rain' | 'monsoon';

export interface RiderProfile {
  id: string;
  name: string;
  role: string;
  speed: number;
  onTime: number;
  initials: string;
  badgeBg: string;
  vehicle?: string;
  rating?: number;
  isCustom?: boolean;
}

export interface PredictionState {
  restaurant: RestaurantKey;
  time: TimeOfDayKey;
  items: number;
  distance: number;
  traffic: TrafficLevel;
  weather: WeatherLevel;
}

export interface PredictionResult {
  rider: RiderProfile;
  restaurantLabel: string;
  prepMin: number;
  signalTrafficMin: number;
  handoverMin: number;
  weatherMin: number;
  totalMin: number;
  minEta: number;
  maxEta: number;
  confidence: number;
  tip: string;
}

export interface DispatchOrder {
  id: string;
  restaurant: string;
  zone: string;
  status: 'In Transit' | 'Delivered';
  rider: string;
  initials: string;
  badgeBg: string;
  traffic: 'Low' | 'Moderate' | 'Heavy';
  weather: 'Clear' | 'Light Rain' | 'Monsoon';
  predicted: string;
  actual: string;
  saved: string;
  itemsSummary: string;
  itemCount: number;
  price: number;
  distanceKm: number;
  isLoggedPrediction?: boolean;
}

export interface BatchRow {
  orderId: string;
  restaurant: string;
  distanceKm: number;
  traffic: TrafficLevel;
  weather: WeatherLevel;
  assignedRider: string;
  predictedEtaMin: number;
  confidenceScore: number;
}

export const ASSETS = {
  map: '/src/assets/images/navapur_isometric_map_1798276380864.jpg',
  rider: '/src/assets/images/delivery_scooter_rider_1798276380826.jpg',
  cafe: '/src/assets/images/cafe_storefront_isometric_1798276381481.jpg',
  burger: '/src/assets/images/burger_takeout_bundle_1798276381254.jpg',
} as const;

export const INITIAL_RIDERS: RiderProfile[] = [
  {
    id: 'abhilesh',
    name: 'Abhilesh',
    role: 'Shortcut Pro · Old Navapur',
    speed: 29,
    onTime: 96,
    initials: 'AB',
    badgeBg: 'bg-light-primary',
    vehicle: 'MH-39 Scooter',
    rating: 4.9,
  },
  {
    id: 'rohan',
    name: 'Rohan',
    role: 'Highway Cruiser · Station Rd',
    speed: 26,
    onTime: 91,
    initials: 'RK',
    badgeBg: 'bg-deep-charcoal',
    vehicle: 'MH-39 EV Bike',
    rating: 4.8,
  },
  {
    id: 'priya',
    name: 'Priya',
    role: 'EV Sprint · Campus Zone',
    speed: 24,
    onTime: 94,
    initials: 'PS',
    badgeBg: 'bg-emerald-deep',
    vehicle: 'MH-39 E-Scooter',
    rating: 4.9,
  },
  {
    id: 'kabir',
    name: 'Kabir',
    role: 'Night Owl · Ring Road',
    speed: 27,
    onTime: 89,
    initials: 'KM',
    badgeBg: 'bg-light-primary',
    vehicle: 'MH-39 Scooter',
    rating: 4.7,
  },
];

export const RESTAURANT_OPTIONS: Record<RestaurantKey, { label: string; prep: number }> = {
  cafe: { label: 'Cafe & Fast Food', prep: 9 },
  biryani: { label: 'Biryani & Thali House', prep: 13 },
  cloud: { label: 'Cloud Kitchen', prep: 11 },
  bakery: { label: 'Artisan Bakery & Bowls', prep: 8 },
};

export const TIME_OPTIONS: Record<TimeOfDayKey, { label: string; add: number }> = {
  morning: { label: 'Morning (8–11 AM)', add: 0 },
  lunch: { label: 'Lunch Rush (12–3 PM)', add: 3 },
  evening: { label: 'Evening Snacks (5–8 PM)', add: 2 },
  night: { label: 'Late Night (9–11 PM)', add: 1 },
};

export const TRAFFIC_MULT: Record<TrafficLevel, number> = {
  low: 1.0,
  moderate: 1.45,
  heavy: 1.95,
};

export const TRAFFIC_LABEL: Record<TrafficLevel, string> = {
  low: 'Low',
  moderate: 'Moderate',
  heavy: 'Heavy',
};

export const WEATHER_ADD: Record<WeatherLevel, number> = {
  clear: 0,
  rain: 4,
  monsoon: 9,
};

export const WEATHER_LABEL: Record<WeatherLevel, string> = {
  clear: 'Clear',
  rain: 'Light Rain',
  monsoon: 'Monsoon',
};

export const PRESET_SCENARIOS: Record<
  'dinner' | 'monsoon' | 'campus',
  { label: string; state: PredictionState }
> = {
  dinner: {
    label: 'Friday Dinner Rush',
    state: {
      restaurant: 'biryani',
      time: 'evening',
      items: 6,
      distance: 4.8,
      traffic: 'heavy',
      weather: 'clear',
    },
  },
  monsoon: {
    label: 'Monsoon Rain + Station Rd',
    state: {
      restaurant: 'cloud',
      time: 'lunch',
      items: 4,
      distance: 5.5,
      traffic: 'moderate',
      weather: 'monsoon',
    },
  },
  campus: {
    label: 'Campus Lunch Express',
    state: {
      restaurant: 'cafe',
      time: 'lunch',
      items: 2,
      distance: 2.1,
      traffic: 'low',
      weather: 'clear',
    },
  },
};

export function computePrediction(
  state: PredictionState,
  rider: RiderProfile
): PredictionResult {
  const rest = RESTAURANT_OPTIONS[state.restaurant] || RESTAURANT_OPTIONS.cafe;
  const timeInfo = TIME_OPTIONS[state.time] || TIME_OPTIONS.lunch;

  const prepMin = Math.round(rest.prep + Math.max(0, state.items - 1) * 1.1 + timeInfo.add);
  const travelRaw = (state.distance / rider.speed) * 60;
  const signalTrafficMin = Math.max(
    3,
    Math.round(travelRaw * TRAFFIC_MULT[state.traffic] + (state.traffic === 'low' ? 1 : 3))
  );
  const handoverMin = Math.max(2, Math.round(2.5 + state.items * 0.45));
  const weatherMin = WEATHER_ADD[state.weather];

  const totalMin = prepMin + signalTrafficMin + handoverMin + weatherMin;
  const spread = state.traffic === 'heavy' || state.weather === 'monsoon' ? 7 : 5;
  const minEta = totalMin;
  const maxEta = totalMin + spread;
  const confidence = Math.max(
    76,
    Math.min(
      97,
      Math.round(
        95 -
          (state.traffic === 'heavy' ? 8 : state.traffic === 'moderate' ? 3 : 0) -
          (state.weather === 'monsoon' ? 6 : state.weather === 'rain' ? 2 : 0)
      )
    )
  );

  let tip = `${rider.name}’s Old Navapur alleyway shortcut keeps Signal Traffic at ${signalTrafficMin} min with ${confidence}% arrival confidence.`;
  if (rider.id !== 'abhilesh') {
    tip = 'Switching to Abhilesh (Old Navapur Shortcut Pro) shaves ~3–4 min off Signal Traffic on this route.';
  } else if (state.traffic === 'heavy') {
    tip = 'Heavy signal congestion detected: dispatching 5 min early before kitchen batching saves up to 6 min.';
  } else if (state.weather === 'monsoon') {
    tip = 'Monsoon buffer active (+9 min): waterproof handover & covered Station Rd route recommended.';
  }

  return {
    rider,
    restaurantLabel: rest.label,
    prepMin,
    signalTrafficMin,
    handoverMin,
    weatherMin,
    totalMin,
    minEta,
    maxEta,
    confidence,
    tip,
  };
}

export const INITIAL_ORDERS: DispatchOrder[] = [
  {
    id: '#NV-2048',
    restaurant: 'Cafe & Fast Food',
    zone: 'Old Navapur',
    status: 'In Transit',
    rider: 'Abhilesh',
    initials: 'AB',
    badgeBg: 'bg-light-primary',
    traffic: 'Low',
    weather: 'Clear',
    predicted: '26–31 min',
    actual: 'ETA 27 min',
    saved: '-4 min via Shortcut',
    itemsSummary: 'Classic Burger, Peri-Peri Fries, Cold Coffee',
    itemCount: 3,
    price: 420,
    distanceKm: 1.9,
  },
  {
    id: '#NV-2045',
    restaurant: 'Royal Biryani House',
    zone: 'Station Road',
    status: 'Delivered',
    rider: 'Rohan',
    initials: 'RK',
    badgeBg: 'bg-deep-charcoal',
    traffic: 'Heavy',
    weather: 'Light Rain',
    predicted: '34–39 min',
    actual: '36 min',
    saved: '-2 min via Bypass',
    itemsSummary: 'Hyderabadi Dum Biryani, Mirchi Salan, Raita',
    itemCount: 4,
    price: 680,
    distanceKm: 4.1,
  },
  {
    id: '#NV-2043',
    restaurant: 'Campus Bowl Co.',
    zone: 'University Area',
    status: 'Delivered',
    rider: 'Priya',
    initials: 'PS',
    badgeBg: 'bg-emerald-deep',
    traffic: 'Low',
    weather: 'Clear',
    predicted: '21–25 min',
    actual: '22 min',
    saved: '-3 min via EV Loop',
    itemsSummary: 'Teriyaki Paneer Bowl, Lime Soda',
    itemCount: 2,
    price: 340,
    distanceKm: 2.1,
  },
  {
    id: '#NV-2041',
    restaurant: 'Navapur Spice Kitchen',
    zone: 'Old Navapur',
    status: 'Delivered',
    rider: 'Abhilesh',
    initials: 'AB',
    badgeBg: 'bg-light-primary',
    traffic: 'Moderate',
    weather: 'Clear',
    predicted: '27–32 min',
    actual: '28 min',
    saved: '-4 min via Shortcut',
    itemsSummary: 'Butter Chicken, Garlic Naan (2), Jeera Rice',
    itemCount: 4,
    price: 590,
    distanceKm: 3.4,
  },
  {
    id: '#NV-2038',
    restaurant: 'Tandoor Express',
    zone: 'Tech Park',
    status: 'In Transit',
    rider: 'Kabir',
    initials: 'KM',
    badgeBg: 'bg-light-primary',
    traffic: 'Moderate',
    weather: 'Monsoon',
    predicted: '33–38 min',
    actual: 'ETA 35 min',
    saved: '-2 min via Ring Rd',
    itemsSummary: 'Smoky Tikka Platter, Rumali Roti, Masala Chaas',
    itemCount: 5,
    price: 750,
    distanceKm: 4.9,
  },
  {
    id: '#NV-2035',
    restaurant: 'Artisan Bakery',
    zone: 'Old Navapur',
    status: 'Delivered',
    rider: 'Abhilesh',
    initials: 'AB',
    badgeBg: 'bg-light-primary',
    traffic: 'Low',
    weather: 'Light Rain',
    predicted: '23–28 min',
    actual: '24 min',
    saved: '-5 min via Shortcut',
    itemsSummary: 'Sourdough Melt, Almond Croissant, Flat White',
    itemCount: 3,
    price: 495,
    distanceKm: 1.8,
  },
];

export const INITIAL_BATCH_ROWS: BatchRow[] = [
  {
    orderId: '#ND-8841',
    restaurant: 'Cafe & Fast Food Hub',
    distanceKm: 3.4,
    traffic: 'low',
    weather: 'clear',
    assignedRider: 'Abhilesh',
    predictedEtaMin: 28.4,
    confidenceScore: 94,
  },
  {
    orderId: '#ND-8842',
    restaurant: 'Royal Biryani House',
    distanceKm: 4.8,
    traffic: 'heavy',
    weather: 'clear',
    assignedRider: 'Rohan',
    predictedEtaMin: 34.2,
    confidenceScore: 91,
  },
  {
    orderId: '#ND-8843',
    restaurant: 'Campus Bowl Co.',
    distanceKm: 2.1,
    traffic: 'low',
    weather: 'clear',
    assignedRider: 'Priya',
    predictedEtaMin: 21.7,
    confidenceScore: 96,
  },
  {
    orderId: '#ND-8844',
    restaurant: 'Navapur Spice Kitchen',
    distanceKm: 3.9,
    traffic: 'moderate',
    weather: 'clear',
    assignedRider: 'Abhilesh',
    predictedEtaMin: 29.8,
    confidenceScore: 92,
  },
  {
    orderId: '#ND-8845',
    restaurant: 'Tandoor Express',
    distanceKm: 5.2,
    traffic: 'moderate',
    weather: 'rain',
    assignedRider: 'Kabir',
    predictedEtaMin: 36.5,
    confidenceScore: 88,
  },
  {
    orderId: '#ND-8846',
    restaurant: 'Artisan Bakery & Bowls',
    distanceKm: 1.8,
    traffic: 'low',
    weather: 'clear',
    assignedRider: 'Abhilesh',
    predictedEtaMin: 19.3,
    confidenceScore: 97,
  },
];

export function downloadCsvFile(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
