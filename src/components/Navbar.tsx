import { useState } from 'react';
import {
  MapPin,
  Download,
  Menu,
  X,
} from 'lucide-react';
import { PageRoute, RiderProfile } from '../data/navadropData';

interface NavbarProps {
  activeRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
  activeRider: RiderProfile;
  onOpenProfileModal: () => void;
  onExportCsv: () => void;
}

const PRIMARY_TABS: { route: PageRoute; label: string; shortLabel?: string }[] = [
  { route: 'predictor', label: 'Live Predictor' },
  { route: 'map', label: 'Live Map & 3D Replay', shortLabel: 'Live Map & 3D' },
  { route: 'squad', label: 'Rider Squad' },
  { route: 'analytics', label: 'Navapur Analytics', shortLabel: 'Analytics' },
  { route: 'history', label: 'Smart Dispatch' },
  { route: 'architecture', label: 'Model Architecture', shortLabel: 'Model Arch' },
  { route: 'batch', label: 'Batch CSV' },
];

export function Navbar({
  activeRoute,
  onNavigate,
  activeRider,
  onOpenProfileModal,
  onExportCsv,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (route: PageRoute) => {
    onNavigate(route);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-4 z-30 rounded-2xl bg-soft-cream px-4 md:px-5 py-3 shadow-xl border border-light-outline-variant">
      <div className="flex items-center justify-between gap-3">
        {/* Brand Logo */}
        <button
          type="button"
          onClick={() => handleNav('predictor')}
          className="flex items-center gap-2 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sunset-orange rounded-lg shrink-0 cursor-pointer"
        >
          <div className="w-9 h-9 rounded-xl bg-sunset-orange flex items-center justify-center text-white shadow-md shrink-0">
            <MapPin className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="flex flex-col text-left leading-tight">
            <span className="font-headline text-[17px] font-extrabold text-deep-charcoal tracking-tight whitespace-nowrap">
              NavaDrop
            </span>
            <span className="font-label text-[10px] font-semibold text-light-on-surface-variant whitespace-nowrap">
              Navapur ETA AI
            </span>
          </div>
        </button>

        {/* Desktop Primary Navigation (7 Requested Tabs) */}
        <nav
          aria-label="Primary Navigation"
          className="hidden xl:flex items-center gap-0.5 bg-light-surface-container-low p-1 rounded-xl border border-light-outline-variant overflow-x-auto"
        >
          {PRIMARY_TABS.map((tab) => {
            const isActive = activeRoute === tab.route;
            return (
              <button
                key={tab.route}
                type="button"
                onClick={() => handleNav(tab.route)}
                className={`px-2.5 py-1.5 rounded-lg font-label text-xs font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-soft-cream text-deep-charcoal shadow-sm'
                    : 'text-light-on-surface-variant hover:text-deep-charcoal hover:bg-soft-cream/70'
                }`}
              >
                {tab.shortLabel ?? tab.label}
              </button>
            );
          })}
        </nav>

        {/* Compact tablet nav (lg only) */}
        <nav
          aria-label="Compact Navigation"
          className="hidden lg:flex xl:hidden items-center gap-0.5 bg-light-surface-container-low p-1 rounded-xl border border-light-outline-variant overflow-x-auto"
        >
          {PRIMARY_TABS.map((tab) => {
            const isActive = activeRoute === tab.route;
            return (
              <button
                key={tab.route}
                type="button"
                onClick={() => handleNav(tab.route)}
                className={`px-2 py-1.5 rounded-lg font-label text-[11px] font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-soft-cream text-deep-charcoal shadow-sm'
                    : 'text-light-on-surface-variant hover:text-deep-charcoal'
                }`}
              >
                {tab.shortLabel ?? tab.label}
              </button>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenProfileModal}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant text-deep-charcoal hover:border-sunset-orange transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0"
          >
            <span
              className="w-6 h-6 rounded-full bg-emerald-green text-white flex items-center justify-center font-label text-xs font-bold shrink-0"
              aria-hidden="true"
            >
              {activeRider.name.charAt(0).toUpperCase()}
            </span>
            <span className="font-label text-xs font-semibold">
              Demo Login ({activeRider.name})
            </span>
          </button>

          <button
            type="button"
            onClick={onExportCsv}
            className="hidden md:inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-deep-charcoal text-soft-cream hover:bg-light-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sunset-orange transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="font-label text-xs font-semibold">Export CSV</span>
          </button>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg bg-light-surface-container-low border border-light-outline-variant text-deep-charcoal hover:bg-light-surface-container cursor-pointer shrink-0"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile & Tablet Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden mt-3 pt-3 border-t border-light-outline-variant flex flex-col gap-2">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
            {PRIMARY_TABS.map((tab) => {
              const isActive = activeRoute === tab.route;
              return (
                <button
                  key={tab.route}
                  type="button"
                  onClick={() => handleNav(tab.route)}
                  className={`px-3 py-2 rounded-lg font-label text-xs font-semibold text-left transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-deep-charcoal text-soft-cream'
                      : 'bg-light-surface-container-low text-deep-charcoal hover:bg-light-surface-container'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleNav('customer')}
              className={`px-3 py-2 rounded-lg font-label text-xs font-semibold text-left transition-colors cursor-pointer ${
                activeRoute === 'customer'
                  ? 'bg-deep-charcoal text-soft-cream'
                  : 'bg-light-surface-container-low text-deep-charcoal hover:bg-light-surface-container'
              }`}
            >
              Customer Tracker
            </button>
            <button
              type="button"
              onClick={() => handleNav('rider')}
              className={`px-3 py-2 rounded-lg font-label text-xs font-semibold text-left transition-colors cursor-pointer ${
                activeRoute === 'rider'
                  ? 'bg-deep-charcoal text-soft-cream'
                  : 'bg-light-surface-container-low text-deep-charcoal hover:bg-light-surface-container'
              }`}
            >
              Rider Companion
            </button>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-light-outline-variant/60">
            <button
              type="button"
              onClick={() => {
                onOpenProfileModal();
                setMobileMenuOpen(false);
              }}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant text-deep-charcoal text-xs font-semibold cursor-pointer"
            >
              <span className="w-5 h-5 rounded-full bg-emerald-green text-white flex items-center justify-center text-[11px] font-bold">
                {activeRider.name.charAt(0).toUpperCase()}
              </span>
              <span>Demo Login ({activeRider.name})</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onExportCsv();
                setMobileMenuOpen(false);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-deep-charcoal text-soft-cream text-xs font-semibold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
