import { useEffect, useState } from 'react';
import { LocateFixed, Play, Pause, RotateCcw, Film, Captions } from 'lucide-react';
import { ASSETS, RiderProfile } from '../data/navadropData';
import { ResilientImage } from '../components/ResilientImage';

interface LiveMapPageProps {
  activeRider: RiderProfile;
  onSyncSnapshot: (corridor: string, traffic: string, progress: number, etaLabel: string) => void;
}

type CorridorKey = 'alley' | 'station' | 'campus';
type SimTrafficKey = 'clear' | 'rush' | 'rain';

const REPLAY_DURATION = 45;

const CORRIDORS: Record<
  CorridorKey,
  {
    label: string;
    distanceLabel: string;
    baseMin: number;
    pathD: string;
    altPathD: string;
    waypoints: { x: number; y: number }[];
    checkpoints: { threshold: number; label: string; meta: string }[];
  }
> = {
  alley: {
    label: 'Old Navapur Alleyway (3.4 km)',
    distanceLabel: '3.4 km',
    baseMin: 26,
    pathD: 'M 100 140 L 190 140 L 190 272 L 390 272 L 390 140 L 580 140 L 580 272 L 665 330',
    altPathD: 'M 100 140 L 580 140 L 580 330 L 665 330',
    waypoints: [
      { x: 100, y: 140 },
      { x: 190, y: 140 },
      { x: 190, y: 272 },
      { x: 390, y: 272 },
      { x: 390, y: 140 },
      { x: 580, y: 140 },
      { x: 580, y: 272 },
      { x: 665, y: 330 },
    ],
    checkpoints: [
      { threshold: 0, label: '01. Cafe & Fast Food Prep', meta: '12 min · Sealed' },
      { threshold: 25, label: '02. Main Chowk Signal', meta: 'Passed in 1.5 min' },
      { threshold: 55, label: '03. Old Navapur Alleyway', meta: 'Shortcut Active' },
      { threshold: 90, label: '04. Doorstep Handover', meta: 'Final Drop-off' },
    ],
  },
  station: {
    label: 'Station Rd Highway (4.1 km)',
    distanceLabel: '4.1 km',
    baseMin: 30,
    pathD: 'M 100 140 L 580 140 L 580 330 L 665 330',
    altPathD: 'M 100 140 L 190 140 L 190 272 L 390 272 L 390 140 L 580 140 L 580 272 L 665 330',
    waypoints: [
      { x: 100, y: 140 },
      { x: 390, y: 140 },
      { x: 580, y: 140 },
      { x: 580, y: 272 },
      { x: 580, y: 330 },
      { x: 665, y: 330 },
    ],
    checkpoints: [
      { threshold: 0, label: '01. Cafe & Fast Food Prep', meta: '12 min · Sealed' },
      { threshold: 30, label: '02. Station Rd Flyover', meta: '+2 signal stops' },
      { threshold: 65, label: '03. Market Cross Junction', meta: 'Heavy flow lane' },
      { threshold: 90, label: '04. Doorstep Handover', meta: 'Final Drop-off' },
    ],
  },
  campus: {
    label: 'Campus Express Loop (2.8 km)',
    distanceLabel: '2.8 km',
    baseMin: 21,
    pathD: 'M 100 140 L 100 272 L 390 272 L 580 272 L 665 330',
    altPathD: 'M 100 140 L 580 140 L 580 330 L 665 330',
    waypoints: [
      { x: 100, y: 140 },
      { x: 100, y: 272 },
      { x: 390, y: 272 },
      { x: 580, y: 272 },
      { x: 665, y: 330 },
    ],
    checkpoints: [
      { threshold: 0, label: '01. Campus Bowl Pickup', meta: '9 min · Ready' },
      { threshold: 25, label: '02. Library Gate Lane', meta: 'EV priority path' },
      { threshold: 60, label: '03. Hostel North Loop', meta: 'Zero signals' },
      { threshold: 90, label: '04. Doorstep Handover', meta: 'Final Drop-off' },
    ],
  },
};

const REPLAY_WAYPOINTS = [
  { x: 24, y: 24 },
  { x: 46, y: 36 },
  { x: 54, y: 49 },
  { x: 66, y: 63 },
  { x: 78, y: 74 },
];

function interpolate(waypoints: { x: number; y: number }[], pct: number) {
  const t = Math.max(0, Math.min(1, pct / 100));
  const totalSegs = waypoints.length - 1;
  const scaled = t * totalSegs;
  const idx = Math.min(totalSegs - 1, Math.floor(scaled));
  const localT = scaled - idx;
  const p1 = waypoints[idx];
  const p2 = waypoints[idx + 1];
  return {
    x: p1.x + (p2.x - p1.x) * localT,
    y: p1.y + (p2.y - p1.y) * localT,
  };
}

function formatClock(sec: number): string {
  const clamped = Math.max(0, Math.min(REPLAY_DURATION, Math.round(sec)));
  const s = clamped.toString().padStart(2, '0');
  return `00:${s}`;
}

export function LiveMapPage({ activeRider, onSyncSnapshot }: LiveMapPageProps) {
  const [corridor, setCorridor] = useState<CorridorKey>('alley');
  const [traffic, setTraffic] = useState<SimTrafficKey>('clear');
  const [progress, setProgress] = useState(38);
  const [playing, setPlaying] = useState(false);

  // 3D Delivery Replay player state (00:00 / 00:45)
  const [replayTime, setReplayTime] = useState(14);
  const [replayPlaying, setReplayPlaying] = useState(false);
  const [replaySpeed, setReplaySpeed] = useState<1 | 2>(1);
  const [captionsEnabled, setCaptionsEnabled] = useState(true);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setProgress((prev) => (prev >= 100 ? 0 : prev + 2));
    }, 120);
    return () => window.clearInterval(timer);
  }, [playing]);

  useEffect(() => {
    if (!replayPlaying) return;
    const timer = window.setInterval(() => {
      setReplayTime((prev) => {
        const next = prev + 0.25 * replaySpeed;
        return next >= REPLAY_DURATION ? 0 : next;
      });
    }, 250);
    return () => window.clearInterval(timer);
  }, [replayPlaying, replaySpeed]);

  const activeCorridor = CORRIDORS[corridor];
  const pos = interpolate(activeCorridor.waypoints, progress);

  const trafficExtra = traffic === 'rush' ? 6 : traffic === 'rain' ? 8 : 0;
  const speedDelta = Math.max(-4, Math.min(4, Math.round((29 - activeRider.speed) * 0.6)));
  const totalMin = Math.max(14, activeCorridor.baseMin + trafficExtra + speedDelta);
  const remMin = Math.max(1, Math.round(totalMin * (1 - progress / 100)));
  const remMax = remMin + 3;
  const conf = traffic === 'clear' ? 92 : traffic === 'rush' ? 85 : 82;
  const speedKmh = Math.max(
    14,
    activeRider.speed - (traffic === 'rush' ? 7 : traffic === 'rain' ? 10 : 0)
  );
  const stageText =
    progress < 25
      ? 'Departing Cafe & Fast Food'
      : progress < 65
        ? 'Passing Alley Gate'
        : progress < 95
          ? 'Approaching Market Cross'
          : 'Arriving at Drop-off';
  const sigColor = traffic === 'rush' ? '#FF5A1F' : traffic === 'rain' ? '#FF9F43' : '#10B981';

  useEffect(() => {
    onSyncSnapshot(corridor, traffic, progress, `${totalMin}–${totalMin + 5}m`);
  }, [corridor, traffic, progress, totalMin, onSyncSnapshot]);

  const handleReset = () => {
    setPlaying(false);
    setProgress(0);
  };

  // Replay derived visuals & live captions
  const replayPct = (replayTime / REPLAY_DURATION) * 100;
  const replayPos = interpolate(REPLAY_WAYPOINTS, replayPct);
  const camScale = 1.06 + Math.sin((replayPct / 100) * Math.PI) * 0.08;
  const camX = (50 - replayPos.x) * 0.18;
  const camY = (50 - replayPos.y) * 0.16;

  const replayCaption =
    replayTime < 10
      ? `[Pickup] ${activeRider.name} (${activeRider.initials}) sealed the order at Cafe & Fast Food and departed at ${speedKmh} km/h.`
      : replayTime < 22
        ? `[Signal Check] ${activeRider.name} cleared Main Chowk ahead of the red cycle — 1.5 min saved vs average.`
        : replayTime < 35
          ? `[Shortcut Active] Taking Old Navapur Alleyway bypass to dodge Station Rd ${traffic === 'rush' ? 'rush-hour' : traffic === 'rain' ? 'monsoon' : 'signal'} delay.`
          : `[Final Handover] ${activeRider.name} is pulling up to the destination pin with ${conf}% arrival confidence.`;

  const replayChapter =
    replayTime < 10
      ? '01 · Kitchen Pickup'
      : replayTime < 22
        ? '02 · Main Chowk'
        : replayTime < 35
          ? '03 · Alleyway Bypass'
          : '04 · Doorstep Drop-off';

  return (
    <div className="flex flex-col gap-6">
      {/* Header & Controls */}
      <section className="rounded-2xl bg-soft-cream p-6 md:p-8 shadow-2xl flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-tint border border-emerald-green text-emerald-deep w-fit">
              <LocateFixed className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="font-label text-xs font-semibold">
                Real-Time Navapur Corridor Telemetry
              </span>
            </span>
            <h1 className="font-display text-3xl md:text-[44px] leading-tight font-extrabold text-deep-charcoal">
              Live Map &amp; 3D Delivery Replay
            </h1>
            <p className="text-sm text-light-on-surface-variant max-w-prose">
              Simulate how {activeRider.name} ({activeRider.initials}) navigates from CAFE → Main Chowk → Alley Gate → DROP, then scrub through the 3D replay below.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-light-primary text-white shadow-md hover:bg-deep-charcoal transition-colors cursor-pointer font-label text-sm font-semibold whitespace-nowrap"
            >
              {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{playing ? 'Pause Simulation' : 'Run Simulation'}</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-4 py-3 rounded-lg bg-light-surface-container-low border border-light-outline-variant text-deep-charcoal hover:bg-light-surface-container transition-colors cursor-pointer font-label text-xs font-semibold whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Corridor Controls Bar */}
        <div className="rounded-xl bg-light-surface-container-low border border-light-outline-variant p-4 grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
          <label className="flex flex-col gap-1">
            <span className="font-label text-xs font-semibold text-deep-charcoal">
              Route Corridor
            </span>
            <select
              value={corridor}
              onChange={(e) => setCorridor(e.target.value as CorridorKey)}
              className="w-full rounded-lg border border-light-outline-variant bg-white px-3 py-2 text-sm text-deep-charcoal focus:border-sunset-orange focus:outline-none focus:ring-2 focus:ring-sunset-orange/40"
            >
              {(Object.keys(CORRIDORS) as CorridorKey[]).map((key) => (
                <option key={key} value={key}>
                  {CORRIDORS[key].label}
                </option>
              ))}
            </select>
          </label>

          <div className="flex flex-col gap-1">
            <span className="font-label text-xs font-semibold text-deep-charcoal">
              Traffic Injection
            </span>
            <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Traffic Injection">
              {(
                [
                  { id: 'clear', label: 'Clear' },
                  { id: 'rush', label: 'Rush' },
                  { id: 'rain', label: 'Rain' },
                ] as { id: SimTrafficKey; label: string }[]
              ).map((item) => {
                const active = traffic === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTraffic(item.id)}
                    className={`px-2.5 py-2 rounded-lg font-label text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-deep-charcoal text-soft-cream'
                        : 'bg-white border border-light-outline-variant text-deep-charcoal hover:bg-light-surface-container'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="sim-scrubber"
                className="font-label text-xs font-semibold text-deep-charcoal"
              >
                Route Progress
              </label>
              <span className="font-label text-xs font-bold text-light-primary tabular-nums">
                {progress}%
              </span>
            </div>
            <input
              id="sim-scrubber"
              type="range"
              min={0}
              max={100}
              value={progress}
              onChange={(e) => setProgress(parseInt(e.target.value, 10))}
              className="w-full h-2 rounded-full bg-light-surface-container cursor-pointer"
            />
          </div>
        </div>
      </section>

      {/* Main Corridor Graph Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 rounded-2xl bg-soft-cream p-6 shadow-2xl flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-headline text-lg font-bold text-deep-charcoal">
              Navapur Live Corridor Graph
            </h2>
            <div className="flex items-center gap-4 text-xs font-semibold">
              <span className="inline-flex items-center gap-1.5 text-deep-charcoal">
                <span className="w-3 h-3 rounded-full bg-sunset-orange inline-block" />
                <span>Active Route</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-light-on-surface-variant">
                <span className="w-3 h-3 rounded-full bg-light-outline inline-block" />
                <span>Alternate Road</span>
              </span>
            </div>
          </div>

          <div className="rounded-xl bg-light-surface-container-low border border-light-outline-variant p-4 overflow-hidden">
            <svg
              viewBox="0 0 760 400"
              className="w-full h-auto"
              role="img"
              aria-label="Interactive Navapur delivery route map"
            >
              {/* City Blocks */}
              <rect x="30" y="30" width="140" height="90" rx="14" fill="#FFE9E3" />
              <rect x="210" y="30" width="160" height="90" rx="14" fill="#FFE9E3" />
              <rect x="410" y="30" width="150" height="90" rx="14" fill="#FFE9E3" />
              <rect x="600" y="30" width="130" height="90" rx="14" fill="#FFE9E3" />

              <rect x="30" y="160" width="140" height="95" rx="14" fill="#FFE2DA" />
              <rect x="210" y="160" width="160" height="95" rx="14" fill="#FFE9E3" />
              <rect x="410" y="160" width="150" height="95" rx="14" fill="#FFE2DA" />
              <rect x="600" y="160" width="130" height="95" rx="14" fill="#FFE9E3" />

              <rect x="30" y="290" width="140" height="80" rx="14" fill="#FFE9E3" />
              <rect x="210" y="290" width="160" height="80" rx="14" fill="#FFE9E3" />
              <rect x="410" y="290" width="150" height="80" rx="14" fill="#FFE9E3" />
              <rect x="600" y="290" width="130" height="80" rx="14" fill="#D1FAE5" />

              {/* Alternate Road */}
              <path
                d={activeCorridor.altPathD}
                fill="none"
                stroke="#8F7067"
                strokeWidth="6"
                strokeDasharray="8 8"
                strokeLinecap="round"
              />

              {/* Active Corridor */}
              <path
                d={activeCorridor.pathD}
                fill="none"
                stroke="#FF5A1F"
                strokeWidth="8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Signal Nodes */}
              <g>
                <circle cx="190" cy="140" r="10" fill={traffic === 'rush' ? '#FF9F43' : '#10B981'} stroke="#FFFDF9" strokeWidth="3" />
                <text x="190" y="122" textAnchor="middle" fontFamily="Inter, sans-serif" fontSize="11" fontWeight="600" fill="#1E1E24">
                  Main Chowk
                </text>
              </g>
              <g>
                <circle cx="390" cy="272" r="10" fill={sigColor} stroke="#FFFDF9" strokeWidth="3" />
                <text x="390" y="254" textAnchor="middle" fontFamily="Inter, sans-serif" fontSize="11" fontWeight="600" fill="#1E1E24">
                  Alley Gate
                </text>
              </g>
              <g>
                <circle cx="580" cy="140" r="10" fill={traffic === 'rain' ? '#FF9F43' : '#10B981'} stroke="#FFFDF9" strokeWidth="3" />
                <text x="580" y="122" textAnchor="middle" fontFamily="Inter, sans-serif" fontSize="11" fontWeight="600" fill="#1E1E24">
                  Market Cross
                </text>
              </g>

              {/* Origin Pin */}
              <g transform="translate(100, 140)">
                <circle r="19" fill="#AE3200" stroke="#FFFDF9" strokeWidth="3" />
                <text y="4" textAnchor="middle" fontFamily="Poppins, sans-serif" fontSize="10" fontWeight="700" fill="#FFFFFF">
                  CAFE
                </text>
              </g>

              {/* Destination Pin */}
              <g transform="translate(665, 330)">
                <circle r="19" fill="#047857" stroke="#FFFDF9" strokeWidth="3" />
                <text y="4" textAnchor="middle" fontFamily="Poppins, sans-serif" fontSize="10" fontWeight="700" fill="#FFFFFF">
                  DROP
                </text>
              </g>

              {/* Animated Rider Marker */}
              <g
                transform={`translate(${Math.round(pos.x)}, ${Math.round(pos.y)})`}
                style={{ transition: 'transform 110ms linear' }}
              >
                <circle r="17" fill="#1E1E24" stroke="#FF9F43" strokeWidth="4" />
                <text y="4" textAnchor="middle" fontFamily="Poppins, sans-serif" fontSize="11" fontWeight="800" fill="#FFFDF9">
                  {activeRider.initials}
                </text>
              </g>
            </svg>
          </div>
        </div>

        {/* Right Telemetry Column */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <div className="rounded-2xl bg-deep-charcoal text-soft-cream p-6 shadow-xl flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-xs font-semibold text-sunset-amber">
                Remaining ETA
              </span>
              <span className="font-label text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-tint text-emerald-deep tabular-nums">
                {conf}% Confidence
              </span>
            </div>
            <span className="font-display text-4xl font-extrabold text-soft-cream tabular-nums">
              {progress >= 100 ? 'Delivered' : `${remMin}–${remMax} min`}
            </span>
            <p className="text-xs text-light-outline-variant">
              {activeRider.name} · {speedKmh} km/h · {stageText}
            </p>
          </div>

          <div className="rounded-2xl bg-soft-cream p-5 shadow-xl flex flex-col gap-3">
            <h3 className="font-headline text-lg font-bold text-deep-charcoal">
              Route Comparison
            </h3>

            <div className="rounded-xl bg-emerald-tint border border-emerald-green p-3.5 flex items-center justify-between">
              <div className="flex flex-col">
                <span className="font-label text-xs font-bold text-deep-charcoal">
                  Alleyway Shortcut
                </span>
                <span className="font-label text-[11px] font-semibold text-emerald-deep">
                  Saves 4 min · 3.4 km
                </span>
              </div>
              <span className="font-headline text-base font-bold text-emerald-deep tabular-nums">
                {totalMin}–{totalMin + 5}m
              </span>
            </div>

            <div className="rounded-xl bg-light-surface-container-low border border-light-outline-variant p-3.5 flex items-center justify-between">
              <div className="flex flex-col">
                <span className="font-label text-xs font-bold text-deep-charcoal">
                  Main Station Rd
                </span>
                <span className="font-label text-[11px] font-semibold text-light-on-surface-variant">
                  +2 Signals · 4.1 km
                </span>
              </div>
              <span className="font-headline text-base font-bold text-deep-charcoal tabular-nums">
                {totalMin + 4}–{totalMin + 10}m
              </span>
            </div>
          </div>

          <div className="rounded-2xl bg-soft-cream p-5 shadow-xl flex flex-col gap-3">
            <h3 className="font-headline text-lg font-bold text-deep-charcoal">
              Live Checkpoints
            </h3>
            <ul className="flex flex-col gap-2">
              {activeCorridor.checkpoints.map((cp) => {
                const done = progress >= cp.threshold;
                return (
                  <li
                    key={cp.label}
                    className={`flex items-center justify-between gap-2 p-3 rounded-lg text-xs ${
                      done
                        ? 'bg-emerald-tint text-deep-charcoal font-semibold'
                        : 'bg-light-surface-container-low text-light-on-surface-variant'
                    }`}
                  >
                    <span className="truncate">{cp.label}</span>
                    <span className="tabular-nums shrink-0">{cp.meta}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>

      {/* Video-Player Style 3D Delivery Replay Card */}
      <section className="rounded-2xl bg-soft-cream p-6 md:p-8 shadow-2xl flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-deep-charcoal text-sunset-amber flex items-center justify-center shrink-0">
              <Film className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="flex flex-col">
              <h2 className="font-headline text-xl font-bold text-deep-charcoal">
                3D Delivery Replay — {activeRider.name} ({activeRider.initials})
              </h2>
              <span className="text-xs text-light-on-surface-variant">
                {replayChapter} · Synced with {activeCorridor.label}
              </span>
            </div>
          </div>

          <span className="font-label text-xs font-semibold text-emerald-deep tabular-nums">
            {speedKmh} km/h · {conf}% Confidence
          </span>
        </div>

        {/* Video Frame */}
        <div className="rounded-2xl bg-deep-charcoal overflow-hidden shadow-xl border border-light-outline-variant/40">
          <div className="relative h-72 sm:h-96 overflow-hidden bg-deep-charcoal">
            <div
              className="w-full h-full relative"
              style={{
                transform: `scale(${camScale.toFixed(3)}) translate(${camX.toFixed(1)}%, ${camY.toFixed(1)}%)`,
                transition: 'transform 240ms linear',
              }}
            >
              <ResilientImage
                src={ASSETS.map}
                alt={`3D Delivery Replay camera following ${activeRider.name} across Navapur`}
                fallbackLabel="3D Replay Stage"
                className="w-full h-full object-cover"
              />

              {/* Animated Route Overlay */}
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="absolute inset-0 w-full h-full pointer-events-none"
              >
                <path
                  d="M 24 24 L 46 36 L 54 49 L 66 63 L 78 74"
                  fill="none"
                  stroke="rgba(255,253,249,0.55)"
                  strokeWidth="1.2"
                  strokeDasharray="2 2"
                />
                <path
                  d="M 24 24 L 46 36 L 54 49 L 66 63 L 78 74"
                  fill="none"
                  stroke="#FF5A1F"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  pathLength={100}
                  strokeDasharray={`${replayPct} 100`}
                />
              </svg>

              {/* Moving Rider Avatar Pin */}
              <div
                className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none"
                style={{
                  left: `${replayPos.x}%`,
                  top: `${replayPos.y}%`,
                  transition: 'left 240ms linear, top 240ms linear',
                }}
              >
                <span className="px-2 py-0.5 rounded-full bg-deep-charcoal text-sunset-amber text-[10px] font-bold shadow-md mb-1 whitespace-nowrap tabular-nums">
                  {activeRider.name} · {speedKmh} km/h
                </span>
                <div className="w-9 h-9 rounded-full bg-sunset-orange border-[3px] border-soft-cream text-white flex items-center justify-center font-headline text-xs font-extrabold shadow-xl">
                  {activeRider.initials}
                </div>
              </div>
            </div>

            {/* Measured Bottom Scrim + Live Captions */}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-deep-charcoal/95 via-deep-charcoal/70 to-transparent pt-12 pb-4 px-4 sm:px-6 flex flex-col gap-2">
              {captionsEnabled && (
                <div className="self-center max-w-2xl text-center rounded-xl bg-deep-charcoal/85 border border-white/15 px-4 py-2 text-xs sm:text-sm font-medium text-soft-cream shadow-lg">
                  {replayCaption}
                </div>
              )}
            </div>

            {/* Top Overlay Chapter Info */}
            <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
              <span className="px-3 py-1 rounded-full bg-deep-charcoal/80 text-soft-cream text-xs font-semibold">
                {replayChapter}
              </span>
              <span className="px-3 py-1 rounded-full bg-deep-charcoal/80 text-sunset-amber text-xs font-semibold tabular-nums">
                {formatClock(replayTime)} / 00:{REPLAY_DURATION}
              </span>
            </div>
          </div>

          {/* Player Transport Controls */}
          <div className="bg-deep-charcoal text-soft-cream px-4 sm:px-6 py-4 flex flex-col gap-3 border-t border-white/10">
            {/* Timeline Scrubber */}
            <div className="flex items-center gap-3">
              <span className="font-label text-xs font-semibold text-light-outline-variant tabular-nums w-11 shrink-0">
                {formatClock(replayTime)}
              </span>
              <input
                type="range"
                aria-label="3D Replay Timeline Scrubber"
                min={0}
                max={REPLAY_DURATION}
                step={0.25}
                value={replayTime}
                onChange={(e) => setReplayTime(parseFloat(e.target.value))}
                className="w-full h-2 rounded-full bg-white/20 cursor-pointer"
              />
              <span className="font-label text-xs font-semibold text-light-outline-variant tabular-nums w-11 text-right shrink-0">
                00:{REPLAY_DURATION}
              </span>
            </div>

            {/* Buttons Row */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setReplayPlaying((p) => !p)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sunset-orange hover:bg-sunset-amber text-deep-charcoal font-label text-xs font-bold transition-colors cursor-pointer"
                >
                  {replayPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  <span>{replayPlaying ? 'Pause' : 'Play Replay'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setReplayPlaying(false);
                    setReplayTime(0);
                  }}
                  aria-label="Restart 3D replay"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 text-soft-cream transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-2">
                {/* 1x / 2x Speed Toggle */}
                <div className="flex items-center bg-white/10 p-0.5 rounded-lg" role="group" aria-label="Replay speed">
                  {([1, 2] as const).map((spd) => (
                    <button
                      key={spd}
                      type="button"
                      onClick={() => setReplaySpeed(spd)}
                      className={`px-3 py-1 rounded-md text-xs font-bold tabular-nums transition-colors cursor-pointer ${
                        replaySpeed === spd
                          ? 'bg-soft-cream text-deep-charcoal'
                          : 'text-soft-cream/80 hover:text-soft-cream'
                      }`}
                    >
                      {spd}x
                    </button>
                  ))}
                </div>

                {/* Captions Toggle */}
                <button
                  type="button"
                  onClick={() => setCaptionsEnabled((c) => !c)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    captionsEnabled
                      ? 'bg-emerald-green text-deep-charcoal'
                      : 'bg-white/10 text-soft-cream/80 hover:text-soft-cream'
                  }`}
                >
                  <Captions className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Captions</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
