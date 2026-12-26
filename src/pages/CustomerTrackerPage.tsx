import { useState } from 'react';
import {
  MapPin,
  Map as MapIcon,
  Bike,
  RefreshCw,
  BellRing,
  Check,
  Clock,
  ShieldCheck,
} from 'lucide-react';
import { ASSETS, DispatchOrder, PageRoute, RiderProfile } from '../data/navadropData';
import { ResilientImage } from '../components/ResilientImage';

interface CustomerTrackerPageProps {
  order: DispatchOrder;
  activeRider: RiderProfile;
  onNavigate: (route: PageRoute) => void;
}

export function CustomerTrackerPage({
  order,
  activeRider,
  onNavigate,
}: CustomerTrackerPageProps) {
  const [currentStep, setCurrentStep] = useState(2);
  const [pingSent, setPingSent] = useState(false);

  const stages = [
    { title: 'Order Confirmed', sub: `19:12 · Accepted by ${order.restaurant}` },
    { title: 'Kitchen Prep (12m)', sub: 'Freshly packed & sealed at 19:24' },
    { title: 'Out for Delivery (Shortcut)', sub: 'Alleyway bypass active (-4 min saved)' },
    { title: 'Arriving Soon', sub: `Approaching 14B ${order.zone} Lane` },
  ];

  const etaWindow =
    currentStep === 2 ? order.predicted : currentStep === 3 ? '1–3 min' : '28–33 min';
  const livePill =
    currentStep === 2 ? '14 min away' : currentStep === 3 ? 'Arriving now' : 'In progress';
  const statusCopy =
    currentStep === 2
      ? `${activeRider.name} is 4 min away via Old Navapur Alleyway`
      : currentStep === 3
        ? `${activeRider.name} just turned onto 14B ${order.zone} Lane`
        : `${activeRider.name} is heading to ${order.restaurant}`;

  return (
    <div className="flex flex-col items-center py-2">
      <div className="w-full max-w-md flex flex-col gap-4">
        {/* Companion Header */}
        <div className="rounded-2xl bg-soft-cream px-4 py-3 shadow-xl flex items-center justify-between gap-2 border border-light-outline-variant">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-sunset-orange flex items-center justify-center text-white shadow-md shrink-0">
              <MapPin className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="flex flex-col leading-tight">
              <span className="font-headline text-sm font-bold text-deep-charcoal">
                NavaDrop Tracker
              </span>
              <span className="font-label text-[11px] font-semibold text-light-on-surface-variant tabular-nums">
                Live Order {order.id}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onNavigate('map')}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant text-deep-charcoal hover:border-sunset-orange text-xs font-semibold transition-colors cursor-pointer"
            >
              <MapIcon className="w-3.5 h-3.5 text-sunset-orange" aria-hidden="true" />
              <span>Live Map</span>
            </button>
          </div>
        </div>

        {/* Dark Charcoal Confidence ETA Card */}
        <section className="rounded-2xl bg-deep-charcoal text-soft-cream p-6 shadow-2xl flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-tint text-emerald-deep text-xs font-semibold tabular-nums">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>92% Confidence</span>
            </span>
            <span className="font-label text-xs font-semibold text-sunset-amber tabular-nums">
              {livePill}
            </span>
          </div>

          <div className="flex items-baseline justify-between gap-2">
            <div className="flex flex-col">
              <span className="font-label text-[11px] font-semibold text-light-outline-variant">
                Predicted Window (P10–P90)
              </span>
              <h1 className="font-display text-3xl font-extrabold text-soft-cream tabular-nums">
                {etaWindow}
              </h1>
            </div>
            <div className="text-right flex flex-col">
              <span className="font-label text-[11px] font-semibold text-light-outline-variant">
                Shortcut Saved
              </span>
              <span className="font-headline text-lg font-extrabold text-emerald-green tabular-nums">
                -4 min
              </span>
            </div>
          </div>

          <div className="rounded-xl bg-white/10 border border-white/10 px-4 py-2.5 flex items-center gap-2.5">
            <Bike className="w-4 h-4 text-sunset-amber shrink-0" aria-hidden="true" />
            <p className="text-xs text-soft-cream">{statusCopy}</p>
          </div>
        </section>

        {/* Visual Order Progress Card */}
        <section className="rounded-2xl bg-soft-cream p-5 shadow-xl flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-headline text-lg font-bold text-deep-charcoal">Order Progress</h2>
            <span className="font-label text-xs font-semibold text-light-primary tabular-nums">
              Step {currentStep + 1} of 4
            </span>
          </div>

          <ul className="flex flex-col gap-2">
            {stages.map((stage, idx) => {
              const isDone = idx < currentStep;
              const isActive = idx === currentStep;
              return (
                <li
                  key={stage.title}
                  className={`flex items-start gap-3 rounded-xl p-3 border ${
                    isActive
                      ? 'bg-amber-tint border-sunset-orange'
                      : isDone
                        ? 'bg-emerald-tint/60 border-emerald-green/40'
                        : 'bg-light-surface-container-low border-light-outline-variant'
                  }`}
                >
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                      isDone
                        ? 'bg-emerald-green text-white'
                        : isActive
                          ? 'bg-sunset-orange text-white'
                          : 'bg-light-outline-variant/50 text-light-on-surface-variant'
                    }`}
                  >
                    {isDone ? (
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : isActive ? (
                      <Bike className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                  </div>
                  <div className="flex flex-col">
                    <span className="font-label text-xs font-bold text-deep-charcoal">
                      {stage.title}
                    </span>
                    <span className="text-xs text-light-on-surface-variant">{stage.sub}</span>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => setCurrentStep((s) => (s < 3 ? s + 1 : 2))}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-lg bg-light-primary text-white shadow-md hover:bg-deep-charcoal transition-colors cursor-pointer font-label text-xs font-semibold whitespace-nowrap"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{currentStep === 3 ? 'Reset Demo Tracker' : 'Next Update'}</span>
            </button>

            <button
              type="button"
              onClick={() => setPingSent(true)}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-lg bg-light-surface-container-low border border-light-outline-variant text-deep-charcoal hover:border-sunset-orange transition-colors cursor-pointer font-label text-xs font-semibold whitespace-nowrap"
            >
              <BellRing className="w-3.5 h-3.5 text-sunset-orange" aria-hidden="true" />
              <span>Ping Rider</span>
            </button>
          </div>

          {pingSent && (
            <p className="text-xs font-semibold text-emerald-deep bg-emerald-tint border border-emerald-green rounded-lg px-3 py-2">
              Ping sent to {activeRider.name} — “At the gate in 4 mins!”
            </p>
          )}
        </section>

        {/* Assigned Rider & Summary Card */}
        <section className="rounded-2xl bg-soft-cream p-5 shadow-xl flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <div
                className={`w-11 h-11 rounded-full ${activeRider.badgeBg} text-white flex items-center justify-center font-headline text-sm font-bold shrink-0 shadow-sm`}
              >
                {activeRider.initials}
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-1">
                  <span className="font-headline text-sm font-bold text-deep-charcoal">
                    {activeRider.name}
                  </span>
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-green" aria-hidden="true" />
                </div>
                <span className="text-[11px] font-semibold text-light-on-surface-variant tabular-nums">
                  {activeRider.rating ?? 4.9}★ · {activeRider.role}
                </span>
              </div>
            </div>

            <span className="font-label text-[11px] font-semibold text-deep-charcoal">
              {activeRider.vehicle ?? 'MH-39 Scooter'}
            </span>
          </div>

          <div className="relative rounded-xl overflow-hidden border border-light-outline-variant bg-white">
            <ResilientImage
              src={ASSETS.map}
              alt="3D isometric preview of delivery route in Navapur"
              fallbackLabel="Route Preview"
              className="w-full h-36 object-cover"
            />
            <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-soft-cream/95 text-deep-charcoal shadow-sm">
                Synced with Live Corridor
              </span>
              <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-deep-charcoal/90 text-soft-cream tabular-nums">
                {order.distanceKm.toFixed(1)} km
              </span>
            </div>
          </div>

          <div className="rounded-xl bg-light-surface-container-low border border-light-outline-variant p-3.5 flex items-center justify-between gap-2">
            <div className="flex flex-col gap-0.5">
              <span className="font-headline text-sm font-bold text-deep-charcoal">
                {order.restaurant} · {order.itemCount} items
              </span>
              <span className="text-xs text-light-on-surface-variant">{order.itemsSummary}</span>
            </div>
            <span className="font-headline text-base font-bold text-deep-charcoal tabular-nums shrink-0">
              ₹{order.price}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('rider')}
            className="w-full py-2.5 rounded-lg bg-light-surface-container-low border border-light-outline-variant text-deep-charcoal hover:border-sunset-orange font-label text-xs font-semibold transition-colors cursor-pointer"
          >
            Switch to Rider Companion View
          </button>
        </section>
      </div>
    </div>
  );
}
