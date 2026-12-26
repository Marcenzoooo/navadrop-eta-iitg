import { useState } from 'react';
import {
  MapPin,
  Map as MapIcon,
  CornerUpRight,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import { ASSETS, DispatchOrder, PageRoute, RiderProfile } from '../data/navadropData';
import { ResilientImage } from '../components/ResilientImage';

interface RiderCompanionPageProps {
  order: DispatchOrder;
  activeRider: RiderProfile;
  onNavigate: (route: PageRoute) => void;
}

export function RiderCompanionPage({
  order,
  activeRider,
  onNavigate,
}: RiderCompanionPageProps) {
  const [step, setStep] = useState(1);

  const steps = [
    { title: '1. Order Picked Up', meta: `${order.restaurant} · Sealed` },
    { title: '2. In Transit (Alleyway)', meta: `${activeRider.speed} km/h · ${order.distanceKm.toFixed(1)} km left` },
    { title: '3. Handover Complete', meta: 'Doorstep Drop-off' },
  ];

  const etaLabel = step === 0 ? '22 min' : step === 1 ? '14 min' : 'Delivered';
  const distLabel = step === 0 ? '3.4 km' : step === 1 ? `${order.distanceKm.toFixed(1)} km` : '0.0 km';
  const actionLabel =
    step === 0
      ? 'Start Alleyway Transit'
      : step === 1
        ? 'Confirm Doorstep Handover'
        : 'Load Next Dispatch (#NV-2042)';
  const earningsText =
    step === 2
      ? `₹715 earned · ${Math.min(99, activeRider.onTime + 1)}% On-Time`
      : `₹640 earned · ${activeRider.onTime}% On-Time`;

  return (
    <div className="flex flex-col items-center py-2">
      <div className="w-full max-w-md flex flex-col gap-4">
        {/* Mobile Header */}
        <div className="rounded-2xl bg-soft-cream px-4 py-3 shadow-xl flex items-center justify-between gap-2 border border-light-outline-variant">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-sunset-orange flex items-center justify-center text-white shadow-md shrink-0">
              <MapPin className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="flex flex-col leading-tight">
              <span className="font-headline text-sm font-bold text-deep-charcoal">
                NavaDrop Rider
              </span>
              <span className="font-label text-[11px] font-semibold text-light-on-surface-variant">
                {activeRider.name} · Active Shift
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('map')}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant text-deep-charcoal hover:border-sunset-orange text-xs font-semibold transition-colors cursor-pointer"
          >
            <MapIcon className="w-3.5 h-3.5 text-sunset-orange" aria-hidden="true" />
            <span>Live Map</span>
          </button>
        </div>

        {/* Live Delivery ETA Card */}
        <section className="rounded-2xl bg-deep-charcoal text-soft-cream p-6 shadow-2xl flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-tint text-emerald-deep text-xs font-semibold tabular-nums">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>92% Confidence</span>
            </span>
            <span className="font-label text-xs font-semibold text-sunset-amber tabular-nums">
              {order.id}
            </span>
          </div>

          <div className="flex items-baseline justify-between gap-2">
            <div className="flex flex-col">
              <span className="font-label text-[11px] font-semibold text-light-outline-variant">
                Drop-off ETA
              </span>
              <h1 className="font-display text-3xl font-extrabold text-soft-cream tabular-nums">
                {etaLabel}
              </h1>
            </div>
            <div className="text-right flex flex-col">
              <span className="font-label text-[11px] font-semibold text-light-outline-variant">
                Remaining
              </span>
              <span className="font-headline text-lg font-extrabold text-sunset-amber tabular-nums">
                {distLabel}
              </span>
            </div>
          </div>

          <p className="text-xs text-light-outline-variant">
            {order.restaurant} → 14B {order.zone} Lane ({order.itemCount} items · Prepaid)
          </p>
        </section>

        {/* Alleyway Shortcut Alert */}
        <section className="rounded-2xl bg-emerald-tint border border-emerald-green p-4 shadow-lg flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-green text-white flex items-center justify-center shrink-0">
            <CornerUpRight className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <span className="font-label text-xs font-bold text-emerald-deep">
                Alleyway Shortcut Active
              </span>
              <span className="font-label text-[11px] font-semibold text-emerald-deep tabular-nums">
                -4 min
              </span>
            </div>
            <p className="text-xs text-deep-charcoal">
              Turn right at Main Chowk Alleyway to bypass Station Rd signal congestion.
            </p>
          </div>
        </section>

        {/* Interactive Delivery Stepper & 1-Tap Action */}
        <section className="rounded-2xl bg-soft-cream p-5 shadow-xl flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-lg font-bold text-deep-charcoal">Delivery Step</h2>
            <span className="font-label text-xs font-semibold text-light-primary tabular-nums">
              Step {step + 1} of 3
            </span>
          </div>

          <ul className="flex flex-col gap-2">
            {steps.map((s, idx) => {
              const done = idx < step;
              const active = idx === step;
              return (
                <li
                  key={s.title}
                  className={`flex items-center justify-between p-3 rounded-xl border text-xs ${
                    active
                      ? 'bg-amber-tint border-sunset-orange text-deep-charcoal font-semibold'
                      : done
                        ? 'bg-emerald-tint border-emerald-green text-deep-charcoal font-semibold'
                        : 'bg-light-surface-container-low border-light-outline-variant text-light-on-surface-variant'
                  }`}
                >
                  <span>{s.title}</span>
                  <span className="tabular-nums">{done ? 'Done' : active ? 'Active' : 'Next'}</span>
                </li>
              );
            })}
          </ul>

          <button
            type="button"
            onClick={() => setStep((s) => (s + 1) % 3)}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg bg-light-primary text-white shadow-lg hover:bg-deep-charcoal transition-colors cursor-pointer font-label text-sm font-semibold"
          >
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            <span>{actionLabel}</span>
          </button>
        </section>

        {/* Mini 3D Route Preview & Shift Stats */}
        <section className="rounded-2xl bg-soft-cream p-4 shadow-xl flex flex-col gap-3">
          <div className="rounded-xl bg-light-surface-container-low border border-light-outline-variant p-3 flex items-center gap-3">
            <ResilientImage
              src={ASSETS.map}
              alt="3D isometric Navapur delivery route map"
              fallbackLabel="Shift Map"
              className="w-24 h-20 object-cover rounded-lg bg-soft-cream border border-light-outline-variant shrink-0"
            />
            <div className="flex flex-col gap-0.5">
              <span className="font-label text-xs font-bold text-deep-charcoal">
                Shift Streak: {step === 2 ? 12 : 11} On-Time
              </span>
              <span className="font-label text-xs font-semibold text-emerald-deep tabular-nums">
                {earningsText}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('customer')}
            className="w-full py-2.5 rounded-lg bg-light-surface-container-low border border-light-outline-variant text-deep-charcoal hover:border-sunset-orange font-label text-xs font-semibold transition-colors cursor-pointer"
          >
            Switch to Customer Order Tracker
          </button>
        </section>
      </div>
    </div>
  );
}
