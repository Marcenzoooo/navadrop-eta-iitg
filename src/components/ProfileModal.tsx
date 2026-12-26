import { X, Check } from 'lucide-react';
import { RiderProfile } from '../data/navadropData';

interface ProfileModalProps {
  open: boolean;
  onClose: () => void;
  riders: RiderProfile[];
  activeRiderId: string;
  onSelectRider: (id: string) => void;
}

export function ProfileModal({
  open,
  onClose,
  riders,
  activeRiderId,
  onSelectRider,
}: ProfileModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-deep-charcoal/60 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-soft-cream p-6 shadow-2xl border border-light-outline-variant flex flex-col gap-4"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-modal-title"
      >
        <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
          <h3 id="profile-modal-title" className="font-headline text-xl font-bold text-deep-charcoal">
            Switch Active Rider Profile
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-full bg-light-surface-container-low text-deep-charcoal hover:bg-light-surface-container flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-light-on-surface-variant">
          Your selected rider updates live ETA predictions, corridor simulation speed, and mobile companion views.
        </p>

        <div className="flex flex-col gap-2.5 max-h-80 overflow-y-auto pr-0.5">
          {riders.map((rider) => {
            const isSelected = rider.id === activeRiderId;
            return (
              <button
                key={rider.id}
                type="button"
                onClick={() => {
                  onSelectRider(rider.id);
                  onClose();
                }}
                className={`w-full p-3.5 rounded-xl border flex items-center justify-between transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-deep-charcoal text-soft-cream border-sunset-orange shadow-md'
                    : 'bg-light-surface-container-low text-deep-charcoal border-light-outline-variant hover:border-sunset-orange'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-10 h-10 rounded-full ${rider.badgeBg} text-white flex items-center justify-center font-headline text-sm font-bold shrink-0`}
                  >
                    {rider.initials}
                  </span>
                  <div className="text-left min-w-0">
                    <div className="font-headline text-sm font-bold truncate">{rider.name}</div>
                    <div
                      className={`text-xs truncate ${
                        isSelected ? 'text-sunset-amber' : 'text-light-on-surface-variant'
                      }`}
                    >
                      {rider.role}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`text-xs font-semibold tabular-nums ${
                      isSelected ? 'text-emerald-green' : 'text-emerald-deep'
                    }`}
                  >
                    {rider.speed} km/h
                  </span>
                  {isSelected && <Check className="w-4 h-4 text-emerald-green" />}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
