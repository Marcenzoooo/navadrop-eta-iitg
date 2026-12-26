import { useState, FormEvent } from 'react';
import {
  Zap,
  ArrowDown,
  Bike,
  UtensilsCrossed,
  TrafficCone,
  Clock,
  ShieldCheck,
  Lightbulb,
  UserPlus,
  X,
  Smartphone,
  Map as MapIcon,
  ClipboardCheck,
  Check,
} from 'lucide-react';
import {
  ASSETS,
  PRESET_SCENARIOS,
  RESTAURANT_OPTIONS,
  TIME_OPTIONS,
  TRAFFIC_LABEL,
  WEATHER_LABEL,
  PredictionResult,
  PredictionState,
  RestaurantKey,
  RiderProfile,
  TimeOfDayKey,
  TrafficLevel,
  WeatherLevel,
  PageRoute,
} from '../data/navadropData';
import { ResilientImage } from '../components/ResilientImage';
import { useAnimatedNumber } from '../hooks/useAnimatedNumber';

interface LivePredictorPageProps {
  predictionState: PredictionState;
  onUpdateState: (patch: Partial<PredictionState>) => void;
  prediction: PredictionResult;
  riders: RiderProfile[];
  activeRiderId: string;
  onSelectRider: (id: string) => void;
  onAddRider: (name: string, zone: string, speed: number) => void;
  onLogPrediction: () => void;
  onNavigate: (route: PageRoute) => void;
}

export function LivePredictorPage({
  predictionState,
  onUpdateState,
  prediction,
  riders,
  activeRiderId,
  onSelectRider,
  onAddRider,
  onLogPrediction,
  onNavigate,
}: LivePredictorPageProps) {
  const [activePreset, setActivePreset] = useState<'dinner' | 'monsoon' | 'campus' | null>(null);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newZone, setNewZone] = useState('');
  const [newSpeed, setNewSpeed] = useState(28);
  const [loggedToast, setLoggedToast] = useState(false);

  const animatedMinEta = useAnimatedNumber(prediction.minEta, 260);
  const animatedMaxEta = useAnimatedNumber(prediction.maxEta, 260);
  const animatedConf = useAnimatedNumber(prediction.confidence, 260);

  const sumBars = Math.max(
    1,
    prediction.prepMin + prediction.signalTrafficMin + prediction.handoverMin + prediction.weatherMin
  );

  const handleLogClick = () => {
    onLogPrediction();
    setLoggedToast(true);
    window.setTimeout(() => setLoggedToast(false), 3000);
  };

  const handlePreset = (key: 'dinner' | 'monsoon' | 'campus') => {
    setActivePreset(key);
    onUpdateState(PRESET_SCENARIOS[key].state);
  };

  const handleSubmitRider = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = newName.trim();
    const trimmedZone = newZone.trim();
    if (!trimmedName) return;
    onAddRider(trimmedName, trimmedZone || 'Navapur Express', Number(newSpeed) || 26);
    setNewName('');
    setNewZone('');
    setNewSpeed(28);
    setAddModalOpen(false);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* 1. HERO SECTION */}
      <section className="rounded-2xl bg-soft-cream p-6 md:p-8 shadow-2xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-6 flex flex-col items-start gap-5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-tint border border-emerald-green text-emerald-deep">
            <Zap className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="font-label text-xs font-semibold">Navapur Hyper-Local Telemetry</span>
          </span>

          <h1 className="font-display text-[36px] md:text-[56px] leading-[1.1] tracking-tight font-extrabold text-deep-charcoal text-balance">
            Every minute, predicted.
          </h1>

          <p className="font-body text-base text-light-on-surface-variant max-w-prose leading-relaxed">
            Predict exact Navapur food delivery ETAs before dispatch by fusing kitchen prep curves, live signal bottlenecks, rider shortcut telemetry, and hyper-local weather buffers.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href="#predictor-dashboard"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-light-primary text-white shadow-lg hover:bg-deep-charcoal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sunset-orange transition-colors duration-150 font-label text-sm font-semibold whitespace-nowrap"
            >
              <span>Predict Delivery Time</span>
              <ArrowDown className="w-4 h-4" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={() => onNavigate('map')}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-lg bg-light-surface-container-low border border-light-outline-variant hover:border-sunset-orange transition-colors cursor-pointer whitespace-nowrap"
            >
              <MapIcon className="w-4 h-4 text-emerald-deep" aria-hidden="true" />
              <span className="font-label text-xs font-semibold text-deep-charcoal tabular-nums">
                {riders.length} Active Navapur Riders
              </span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 flex flex-col gap-4">
          <div className="rounded-2xl bg-light-surface-container-low border border-light-outline-variant p-3 shadow-inner overflow-hidden">
            <ResilientImage
              src={ASSETS.map}
              alt="3D isometric Navapur city route map showing restaurant pickup, delivery scooter rider, and destination"
              fallbackLabel="Navapur 3D Corridor Map"
              className="w-full h-72 md:h-80 object-cover mx-auto rounded-xl"
            />
          </div>

          {/* Live Hero Readout Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <span className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-full bg-soft-cream border border-light-outline-variant shadow-sm text-deep-charcoal">
              <UtensilsCrossed className="w-3.5 h-3.5 text-sunset-orange shrink-0" aria-hidden="true" />
              <span className="font-label text-xs font-semibold tabular-nums whitespace-nowrap">
                Prep: {prediction.prepMin}m
              </span>
            </span>

            <span className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-full bg-emerald-tint border border-emerald-green shadow-sm text-emerald-deep">
              <TrafficCone className="w-3.5 h-3.5 text-emerald-deep shrink-0" aria-hidden="true" />
              <span className="font-label text-xs font-semibold whitespace-nowrap">
                {TRAFFIC_LABEL[predictionState.traffic]}
              </span>
            </span>

            <span className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-full bg-deep-charcoal shadow-sm text-soft-cream">
              <Clock className="w-3.5 h-3.5 text-sunset-amber shrink-0" aria-hidden="true" />
              <span className="font-label text-xs font-semibold tabular-nums whitespace-nowrap">
                {animatedMinEta}–{animatedMaxEta}m
              </span>
            </span>

            <span className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-full bg-emerald-tint border border-emerald-green shadow-sm text-emerald-deep">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-deep shrink-0" aria-hidden="true" />
              <span className="font-label text-xs font-semibold tabular-nums whitespace-nowrap">
                {animatedConf}% Conf.
              </span>
            </span>
          </div>
        </div>
      </section>

      {/* 2. INTERACTIVE PREDICTOR DASHBOARD */}
      <section
        id="predictor-dashboard"
        className="rounded-2xl bg-soft-cream p-6 md:p-8 shadow-2xl flex flex-col gap-6 scroll-mt-28"
      >
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-light-outline-variant pb-4">
          <div className="flex flex-col gap-1">
            <h2 className="font-headline text-2xl md:text-[28px] font-extrabold text-deep-charcoal">
              Interactive ETA Predictor
            </h2>
            <p className="text-sm text-light-on-surface-variant">
              Adjust order, route, and weather parameters to inspect live bottleneck breakdowns across Navapur.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant">
            <Bike className="w-4 h-4 text-sunset-orange" aria-hidden="true" />
            <span className="font-label text-xs font-semibold text-deep-charcoal tabular-nums">
              Active Rider: {prediction.rider.name} ({prediction.rider.speed} km/h)
            </span>
          </div>
        </div>

        {/* 1-Click Scenario Presets */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-label text-xs font-semibold text-light-on-surface-variant">
            Pitch Presets:
          </span>
          {(Object.keys(PRESET_SCENARIOS) as Array<'dinner' | 'monsoon' | 'campus'>).map((key) => {
            const isSelected = activePreset === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => handlePreset(key)}
                className={`px-3 py-1.5 rounded-full font-label text-xs font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                  isSelected
                    ? 'bg-deep-charcoal text-soft-cream'
                    : 'bg-light-surface-container-low border border-light-outline-variant text-deep-charcoal hover:border-sunset-orange hover:bg-amber-tint'
                }`}
              >
                {PRESET_SCENARIOS[key].label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Panel: Inputs */}
          <div className="lg:col-span-6 rounded-xl bg-light-surface-container-low border border-light-outline-variant p-6 flex flex-col gap-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-xs font-semibold text-deep-charcoal">
                  Restaurant Type
                </span>
                <select
                  value={predictionState.restaurant}
                  onChange={(e) => {
                    setActivePreset(null);
                    onUpdateState({ restaurant: e.target.value as RestaurantKey });
                  }}
                  className="w-full rounded-lg border border-light-outline-variant bg-white px-3 py-2.5 text-sm text-deep-charcoal focus:border-sunset-orange focus:outline-none focus:ring-2 focus:ring-sunset-orange/40"
                >
                  {(Object.keys(RESTAURANT_OPTIONS) as RestaurantKey[]).map((key) => (
                    <option key={key} value={key}>
                      {RESTAURANT_OPTIONS[key].label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-xs font-semibold text-deep-charcoal">
                  Time of Day
                </span>
                <select
                  value={predictionState.time}
                  onChange={(e) => {
                    setActivePreset(null);
                    onUpdateState({ time: e.target.value as TimeOfDayKey });
                  }}
                  className="w-full rounded-lg border border-light-outline-variant bg-white px-3 py-2.5 text-sm text-deep-charcoal focus:border-sunset-orange focus:outline-none focus:ring-2 focus:ring-sunset-orange/40"
                >
                  {(Object.keys(TIME_OPTIONS) as TimeOfDayKey[]).map((key) => (
                    <option key={key} value={key}>
                      {TIME_OPTIONS[key].label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1.5 sm:col-span-2">
                <span className="font-label text-xs font-semibold text-deep-charcoal">
                  Assigned Rider
                </span>
                <select
                  value={activeRiderId}
                  onChange={(e) => onSelectRider(e.target.value)}
                  className="w-full rounded-lg border border-light-outline-variant bg-white px-3 py-2.5 text-sm text-deep-charcoal focus:border-sunset-orange focus:outline-none focus:ring-2 focus:ring-sunset-orange/40"
                >
                  {riders.map((rider) => (
                    <option key={rider.id} value={rider.id}>
                      {rider.name} — {rider.role} ({rider.speed} km/h · {rider.onTime}% on-time)
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {/* Order Size Slider */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="input-items"
                  className="font-label text-xs font-semibold text-deep-charcoal"
                >
                  Order Size (items)
                </label>
                <span className="font-label text-sm font-bold text-light-primary tabular-nums">
                  {predictionState.items} {predictionState.items === 1 ? 'item' : 'items'}
                </span>
              </div>
              <input
                id="input-items"
                type="range"
                min={1}
                max={12}
                value={predictionState.items}
                onChange={(e) => {
                  setActivePreset(null);
                  onUpdateState({ items: parseInt(e.target.value, 10) });
                }}
                className="w-full h-2 rounded-full bg-light-surface-container cursor-pointer"
              />
            </div>

            {/* Distance Slider */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="input-distance"
                  className="font-label text-xs font-semibold text-deep-charcoal"
                >
                  Distance (km)
                </label>
                <span className="font-label text-sm font-bold text-light-primary tabular-nums">
                  {predictionState.distance.toFixed(1)} km
                </span>
              </div>
              <input
                id="input-distance"
                type="range"
                min={0.5}
                max={10}
                step={0.1}
                value={predictionState.distance}
                onChange={(e) => {
                  setActivePreset(null);
                  onUpdateState({ distance: parseFloat(e.target.value) });
                }}
                className="w-full h-2 rounded-full bg-light-surface-container cursor-pointer"
              />
            </div>

            {/* Traffic Level */}
            <div className="flex flex-col gap-1.5">
              <span className="font-label text-xs font-semibold text-deep-charcoal">
                Traffic Level
              </span>
              <div className="grid grid-cols-3 gap-2" role="group" aria-label="Traffic Level">
                {(['low', 'moderate', 'heavy'] as TrafficLevel[]).map((level) => {
                  const active = predictionState.traffic === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      onClick={() => {
                        setActivePreset(null);
                        onUpdateState({ traffic: level });
                      }}
                      className={`px-3 py-2.5 rounded-lg font-label text-xs font-semibold transition-colors duration-150 cursor-pointer ${
                        active
                          ? 'bg-deep-charcoal text-soft-cream'
                          : 'bg-white border border-light-outline-variant text-deep-charcoal hover:bg-light-surface-container'
                      }`}
                    >
                      {TRAFFIC_LABEL[level]}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Weather */}
            <div className="flex flex-col gap-1.5">
              <span className="font-label text-xs font-semibold text-deep-charcoal">Weather</span>
              <div className="grid grid-cols-3 gap-2" role="group" aria-label="Weather">
                {(['clear', 'rain', 'monsoon'] as WeatherLevel[]).map((level) => {
                  const active = predictionState.weather === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      onClick={() => {
                        setActivePreset(null);
                        onUpdateState({ weather: level });
                      }}
                      className={`px-3 py-2.5 rounded-lg font-label text-xs font-semibold transition-colors duration-150 cursor-pointer ${
                        active
                          ? 'bg-deep-charcoal text-soft-cream'
                          : 'bg-white border border-light-outline-variant text-deep-charcoal hover:bg-light-surface-container'
                      }`}
                    >
                      {WEATHER_LABEL[level]}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Panel: Outputs */}
          <div className="lg:col-span-6 flex flex-col gap-5">
            {/* Dark Charcoal ETA Output */}
            <div className="rounded-2xl bg-deep-charcoal text-soft-cream p-6 shadow-xl flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-label text-xs font-semibold text-sunset-amber">
                  Predicted Confidence Range ETA
                </span>
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-tint text-emerald-deep">
                  <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="font-label text-xs font-semibold tabular-nums">
                    {animatedConf}% On-Time Confidence
                  </span>
                </span>
              </div>

              <div className="flex items-baseline justify-between gap-4">
                <span className="font-display text-4xl md:text-[56px] leading-none font-extrabold text-soft-cream tabular-nums">
                  {animatedMinEta}–{animatedMaxEta} min
                </span>
              </div>

              <p className="text-sm text-light-outline-variant">
                Route: {prediction.restaurantLabel} → Old Navapur · {predictionState.distance.toFixed(1)} km via {prediction.rider.name}
              </p>

              {/* Log Prediction & Companion Shortcut Links */}
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={handleLogClick}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-sunset-orange hover:bg-sunset-amber text-deep-charcoal text-xs font-bold transition-colors cursor-pointer"
                >
                  {loggedToast ? (
                    <>
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Logged to Dispatch</span>
                    </>
                  ) : (
                    <>
                      <ClipboardCheck className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Log Prediction</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('customer')}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-soft-cream text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Smartphone className="w-3.5 h-3.5 text-sunset-amber" aria-hidden="true" />
                  <span>Customer Tracker</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('rider')}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-soft-cream text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Bike className="w-3.5 h-3.5 text-emerald-green" aria-hidden="true" />
                  <span>Rider Companion</span>
                </button>
              </div>
            </div>

            {/* Bottleneck Breakdown Bars */}
            <div className="rounded-xl bg-light-surface-container-low border border-light-outline-variant p-6 flex flex-col gap-4">
              <h3 className="font-headline text-lg font-bold text-deep-charcoal">
                Bottleneck Breakdown
              </h3>

              <div className="flex flex-col gap-3">
                {[
                  {
                    label: 'Kitchen Prep',
                    value: prediction.prepMin,
                    pct: Math.round((prediction.prepMin / sumBars) * 100),
                    barClass: 'bg-sunset-orange',
                  },
                  {
                    label: 'Signal Traffic',
                    value: prediction.signalTrafficMin,
                    pct: Math.round((prediction.signalTrafficMin / sumBars) * 100),
                    barClass: 'bg-sunset-amber',
                  },
                  {
                    label: 'Handover',
                    value: prediction.handoverMin,
                    pct: Math.round((prediction.handoverMin / sumBars) * 100),
                    barClass: 'bg-emerald-green',
                  },
                  {
                    label: 'Weather Buffer',
                    value: prediction.weatherMin,
                    pct: Math.max(prediction.weatherMin > 0 ? 6 : 2, Math.round((prediction.weatherMin / sumBars) * 100)),
                    barClass: 'bg-deep-charcoal',
                  },
                ].map((bar) => (
                  <div key={bar.label} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between">
                      <span className="font-label text-xs font-semibold text-deep-charcoal">
                        {bar.label}
                      </span>
                      <span className="font-label text-xs font-semibold text-deep-charcoal tabular-nums">
                        {bar.value} min
                      </span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-light-surface-container overflow-hidden">
                      <div
                        className={`h-full rounded-full ${bar.barClass} transition-all duration-300`}
                        style={{ width: `${Math.min(100, bar.pct)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Live What-If Optimizer Tip */}
            <div className="rounded-xl bg-emerald-tint border border-emerald-green p-4 flex flex-wrap sm:flex-nowrap items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-emerald-green text-white flex items-center justify-center shrink-0">
                  <Lightbulb className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="font-label text-xs font-bold text-emerald-deep">
                    What-If Optimizer
                  </span>
                  <p className="text-sm text-deep-charcoal">{prediction.tip}</p>
                </div>
              </div>
              {activeRiderId !== 'abhilesh' && (
                <button
                  type="button"
                  onClick={() => onSelectRider('abhilesh')}
                  className="px-3 py-1.5 rounded-lg bg-emerald-deep text-white text-xs font-semibold hover:bg-deep-charcoal transition-colors cursor-pointer whitespace-nowrap shrink-0 self-center"
                >
                  Switch to Abhilesh
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 3. NAVAPUR RIDER SQUAD */}
      <section className="rounded-2xl bg-soft-cream p-6 md:p-8 shadow-2xl flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <h2 className="font-headline text-2xl md:text-[28px] font-extrabold text-deep-charcoal">
            Navapur Rider Squad
          </h2>
          <p className="text-sm text-light-on-surface-variant">
            Select a rider to recalculate live ETA using their hyper-local speed and zone expertise.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-stretch">
          {riders.map((rider) => {
            const isActive = rider.id === activeRiderId;
            return (
              <button
                key={rider.id}
                type="button"
                onClick={() => onSelectRider(rider.id)}
                className={`text-left rounded-xl p-4 flex flex-col justify-between gap-4 transition-colors duration-150 cursor-pointer h-full ${
                  isActive
                    ? 'bg-deep-charcoal text-soft-cream shadow-lg ring-2 ring-sunset-orange'
                    : 'bg-light-surface-container-low border border-light-outline-variant text-deep-charcoal hover:bg-light-surface-container'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-full ${rider.badgeBg} text-white flex items-center justify-center font-headline text-sm font-bold shrink-0`}
                  >
                    {rider.initials}
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-headline text-sm font-bold truncate">{rider.name}</span>
                    <span
                      className={`font-label text-[11px] font-semibold truncate ${
                        isActive ? 'text-sunset-amber' : 'text-light-on-surface-variant'
                      }`}
                    >
                      {rider.role}
                    </span>
                  </div>
                </div>
                <div
                  className={`flex items-center justify-between pt-3 border-t ${
                    isActive ? 'border-white/15' : 'border-light-outline-variant'
                  }`}
                >
                  <span className="font-label text-xs font-semibold tabular-nums">
                    {rider.speed} km/h
                  </span>
                  <span
                    className={`font-label text-[11px] font-semibold tabular-nums ${
                      isActive ? 'text-emerald-green' : 'text-emerald-deep'
                    }`}
                  >
                    {isActive ? 'Selected' : `${rider.onTime}% On-Time`}
                  </span>
                </div>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setAddModalOpen(true)}
            className="rounded-xl bg-soft-cream border-2 border-dashed border-light-outline-variant p-4 flex flex-col items-center justify-center gap-1.5 text-center hover:border-sunset-orange hover:bg-light-surface-container-low transition-colors duration-150 cursor-pointer h-full min-h-[120px]"
          >
            <UserPlus className="w-6 h-6 text-sunset-orange" aria-hidden="true" />
            <span className="font-headline text-sm font-bold text-deep-charcoal">
              + Add Friend as Rider
            </span>
            <span className="font-label text-[11px] font-semibold text-light-on-surface-variant">
              Simulate custom speed
            </span>
          </button>
        </div>
      </section>

      {/* 4. VISUAL SHOWCASE CARDS */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
        <article className="rounded-2xl bg-soft-cream p-5 shadow-xl flex flex-col gap-4 h-full">
          <div className="rounded-xl bg-light-surface-container-low overflow-hidden">
            <ResilientImage
              src={ASSETS.rider}
              alt="3D illustration of a smiling Navapur delivery scooter rider in an orange helmet"
              fallbackLabel="Rider Telemetry"
              className="w-full h-52 object-cover"
            />
          </div>
          <div className="flex flex-col gap-1">
            <h3 className="font-headline text-lg font-bold text-deep-charcoal">
              Hyper-Local Rider Telemetry
            </h3>
            <p className="text-sm text-light-on-surface-variant">
              Models individual scooter cruising speeds and alleyway shortcut familiarity across Old Navapur.
            </p>
          </div>
        </article>

        <article className="rounded-2xl bg-soft-cream p-5 shadow-xl flex flex-col gap-4 h-full">
          <div className="rounded-xl bg-light-surface-container-low overflow-hidden">
            <ResilientImage
              src={ASSETS.cafe}
              alt="3D isometric Cafe and Fast Food storefront with orange awning and parked delivery scooter"
              fallbackLabel="Kitchen Prep Modeling"
              className="w-full h-52 object-cover"
            />
          </div>
          <div className="flex flex-col gap-1">
            <h3 className="font-headline text-lg font-bold text-deep-charcoal">
              Kitchen Prep Modeling
            </h3>
            <p className="text-sm text-light-on-surface-variant">
              Accounts for restaurant category, concurrent rush-hour queues, and item batching delays.
            </p>
          </div>
        </article>

        <article className="rounded-2xl bg-soft-cream p-5 shadow-xl flex flex-col gap-4 h-full">
          <div className="rounded-xl bg-light-surface-container-low overflow-hidden">
            <ResilientImage
              src={ASSETS.burger}
              alt="3D illustration of a gourmet burger, crinkle fries, and sealed brown takeout bag"
              fallbackLabel="Handover & Packaging"
              className="w-full h-52 object-cover"
            />
          </div>
          <div className="flex flex-col gap-1">
            <h3 className="font-headline text-lg font-bold text-deep-charcoal">
              Handover &amp; Packaging Buffer
            </h3>
            <p className="text-sm text-light-on-surface-variant">
              Captures order-size sealing time and doorstep drop-off latency for tight confidence bounds.
            </p>
          </div>
        </article>
      </section>

      {/* Modal: Add Friend as Rider */}
      {addModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-deep-charcoal/60 p-4 backdrop-blur-[2px]"
          onClick={() => setAddModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-soft-cream p-6 shadow-2xl border border-light-outline-variant flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-rider-title"
          >
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
              <h3 id="add-rider-title" className="font-headline text-xl font-bold text-deep-charcoal">
                Add Friend as Rider
              </h3>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                aria-label="Close modal"
                className="w-9 h-9 rounded-full bg-light-surface-container-low text-deep-charcoal hover:bg-light-surface-container flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitRider} className="flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-xs font-semibold text-deep-charcoal">
                  Friend’s Name
                </span>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g., Siddharth"
                  className="w-full rounded-lg border border-light-outline-variant bg-white px-3 py-2 text-sm text-deep-charcoal focus:border-sunset-orange focus:outline-none focus:ring-2 focus:ring-sunset-orange/40"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-xs font-semibold text-deep-charcoal">
                  Specialty &amp; Zone
                </span>
                <input
                  type="text"
                  required
                  value={newZone}
                  onChange={(e) => setNewZone(e.target.value)}
                  placeholder="e.g., Market Lane Express"
                  className="w-full rounded-lg border border-light-outline-variant bg-white px-3 py-2 text-sm text-deep-charcoal focus:border-sunset-orange focus:outline-none focus:ring-2 focus:ring-sunset-orange/40"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-xs font-semibold text-deep-charcoal">
                  Average Speed (km/h)
                </span>
                <input
                  type="number"
                  min={15}
                  max={45}
                  required
                  value={newSpeed}
                  onChange={(e) => setNewSpeed(parseInt(e.target.value, 10) || 26)}
                  className="w-full rounded-lg border border-light-outline-variant bg-white px-3 py-2 text-sm text-deep-charcoal tabular-nums focus:border-sunset-orange focus:outline-none focus:ring-2 focus:ring-sunset-orange/40"
                />
              </label>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-light-surface-container-low text-deep-charcoal font-label text-xs font-semibold hover:bg-light-surface-container cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-light-primary text-white font-label text-xs font-semibold hover:bg-deep-charcoal cursor-pointer"
                >
                  Add to Squad
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
