import { FormEvent, useState } from 'react';
import {
  Bike,
  UserPlus,
  Check,
  Trash2,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { PageRoute, RiderProfile } from '../data/navadropData';

interface RiderSquadPageProps {
  riders: RiderProfile[];
  activeRiderId: string;
  onSelectRider: (id: string) => void;
  onAddRider: (name: string, zone: string, speed: number) => void;
  onRemoveRider: (id: string) => void;
  onNavigate: (route: PageRoute) => void;
}

export function RiderSquadPage({
  riders,
  activeRiderId,
  onSelectRider,
  onAddRider,
  onRemoveRider,
  onNavigate,
}: RiderSquadPageProps) {
  const [name, setName] = useState('');
  const [zone, setZone] = useState('');
  const [speed, setSpeed] = useState(28);
  const [addedMessage, setAddedMessage] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedZone = zone.trim();
    if (!trimmedName) return;
    onAddRider(trimmedName, trimmedZone || 'Old Navapur Express', Number(speed) || 26);
    setAddedMessage(`${trimmedName} joined the squad and is now selected in Live Predictor.`);
    setName('');
    setZone('');
    setSpeed(28);
    window.setTimeout(() => setAddedMessage(null), 4000);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <section className="rounded-2xl bg-soft-cream p-6 md:p-8 shadow-2xl flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-tint border border-emerald-green text-emerald-deep w-fit">
              <Bike className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="font-label text-xs font-semibold">
                {riders.length} Active Navapur Riders
              </span>
            </span>
            <h1 className="font-display text-3xl md:text-[44px] leading-tight font-extrabold text-deep-charcoal">
              Rider Squad Manager
            </h1>
            <p className="text-sm text-light-on-surface-variant max-w-prose">
              Pre-loaded with Abhilesh (Old Navapur Shortcut Pro) and friends. Add custom riders to immediately test their speed in the Live ETA Predictor and 3D Delivery Replay.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('predictor')}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-light-primary text-white shadow-md hover:bg-deep-charcoal transition-colors cursor-pointer font-label text-xs font-semibold whitespace-nowrap"
          >
            <span>Open Live Predictor</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Main Split: Rider Cards + Add Friend Form */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Squad Roster */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch">
            {riders.map((rider) => {
              const isSelected = rider.id === activeRiderId;
              const speedPct = Math.min(100, Math.round((rider.speed / 45) * 100));
              return (
                <article
                  key={rider.id}
                  className={`card-hover-lift rounded-2xl p-5 flex flex-col justify-between gap-4 border transition-colors h-full ${
                    isSelected
                      ? 'bg-deep-charcoal text-soft-cream border-sunset-orange shadow-xl'
                      : 'bg-soft-cream text-deep-charcoal border-light-outline-variant shadow-lg'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-12 h-12 rounded-full ${rider.badgeBg} text-white flex items-center justify-center font-headline text-sm font-extrabold shrink-0`}
                      >
                        {rider.initials}
                      </div>
                      <div className="flex flex-col min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h2 className="font-headline text-base font-bold truncate">
                            {rider.name}
                          </h2>
                          {rider.id === 'abhilesh' && (
                            <ShieldCheck className="w-4 h-4 text-emerald-green shrink-0" aria-hidden="true" />
                          )}
                        </div>
                        <span
                          className={`font-label text-xs truncate ${
                            isSelected ? 'text-sunset-amber' : 'text-light-on-surface-variant'
                          }`}
                        >
                          {rider.role}
                        </span>
                      </div>
                    </div>

                    {rider.isCustom && (
                      <button
                        type="button"
                        onClick={() => onRemoveRider(rider.id)}
                        aria-label={`Remove ${rider.name}`}
                        className={`p-1.5 rounded-lg transition-colors cursor-pointer shrink-0 ${
                          isSelected
                            ? 'text-light-outline-variant hover:bg-white/10 hover:text-white'
                            : 'text-light-outline hover:bg-light-error-container hover:text-light-error'
                        }`}
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  {/* Speed Bar */}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className={isSelected ? 'text-light-outline-variant' : 'text-light-on-surface-variant'}>
                        Avg Speed
                      </span>
                      <span className="tabular-nums">{rider.speed} km/h</span>
                    </div>
                    <div className={`w-full h-2 rounded-full overflow-hidden ${isSelected ? 'bg-white/15' : 'bg-light-surface-container'}`}>
                      <div
                        className="h-full rounded-full bg-sunset-orange transition-all duration-300"
                        style={{ width: `${speedPct}%` }}
                      />
                    </div>
                  </div>

                  <div
                    className={`flex items-center justify-between pt-3 border-t ${
                      isSelected ? 'border-white/15' : 'border-light-outline-variant'
                    }`}
                  >
                    <span
                      className={`font-label text-xs font-semibold tabular-nums ${
                        isSelected ? 'text-emerald-green' : 'text-emerald-deep'
                      }`}
                    >
                      {rider.onTime}% On-Time · {rider.rating ?? 4.8}★
                    </span>

                    <button
                      type="button"
                      onClick={() => onSelectRider(rider.id)}
                      className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg font-label text-xs font-semibold transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-emerald-green text-deep-charcoal'
                          : 'bg-light-surface-container-low text-deep-charcoal hover:bg-deep-charcoal hover:text-soft-cream'
                      }`}
                    >
                      {isSelected ? (
                        <>
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Active</span>
                        </>
                      ) : (
                        <span>Select Rider</span>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Right: + Add Friend as Rider Inline Form */}
        <div className="lg:col-span-5 rounded-2xl bg-soft-cream p-6 shadow-2xl border border-light-outline-variant flex flex-col gap-5 sticky top-24">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-sunset-orange text-white flex items-center justify-center shrink-0">
              <UserPlus className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="flex flex-col">
              <h2 className="font-headline text-lg font-bold text-deep-charcoal">
                + Add Friend as Rider
              </h2>
              <span className="text-xs text-light-on-surface-variant">
                Instantly updates the Predictor dropdown &amp; 3D Replay
              </span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-xs font-semibold text-deep-charcoal">
                Friend’s Name
              </span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Siddharth"
                className="w-full rounded-lg border border-light-outline-variant bg-white px-3.5 py-2.5 text-sm text-deep-charcoal focus:border-sunset-orange focus:outline-none focus:ring-2 focus:ring-sunset-orange/40"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-xs font-semibold text-deep-charcoal">
                Specialty &amp; Zone
              </span>
              <input
                type="text"
                required
                value={zone}
                onChange={(e) => setZone(e.target.value)}
                placeholder="e.g., Market Lane Express"
                className="w-full rounded-lg border border-light-outline-variant bg-white px-3.5 py-2.5 text-sm text-deep-charcoal focus:border-sunset-orange focus:outline-none focus:ring-2 focus:ring-sunset-orange/40"
              />
            </label>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="squad-speed-range" className="font-label text-xs font-semibold text-deep-charcoal">
                  Average Cruising Speed
                </label>
                <span className="font-label text-sm font-bold text-light-primary tabular-nums">
                  {speed} km/h
                </span>
              </div>
              <input
                id="squad-speed-range"
                type="range"
                min={15}
                max={45}
                value={speed}
                onChange={(e) => setSpeed(parseInt(e.target.value, 10))}
                className="w-full h-2 rounded-full bg-light-surface-container cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-light-on-surface-variant tabular-nums">
                <span>15 km/h (Careful)</span>
                <span>45 km/h (Express)</span>
              </div>
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-light-primary text-white shadow-md hover:bg-deep-charcoal transition-colors cursor-pointer font-label text-sm font-semibold"
            >
              <UserPlus className="w-4 h-4" aria-hidden="true" />
              <span>Add to Rider Squad</span>
            </button>

            {addedMessage && (
              <div className="rounded-xl bg-emerald-tint border border-emerald-green p-3 text-xs font-semibold text-emerald-deep flex items-center gap-2">
                <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{addedMessage}</span>
              </div>
            )}
          </form>
        </div>
      </section>
    </div>
  );
}
