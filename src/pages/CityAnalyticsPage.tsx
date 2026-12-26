import { useState } from 'react';
import {
  BarChart3,
  ShoppingBag,
  Clock,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';

type WindowKey = 'live' | 'lunch' | 'day';

const WINDOW_DATA: Record<
  WindowKey,
  {
    orders: string;
    eta: string;
    ontime: string;
    delay: string;
    zones: {
      name: string;
      status: 'Low' | 'Moderate' | 'Heavy';
      eta: string;
      note: string;
      cardBg: string;
      badgeBg: string;
      heat: string[];
    }[];
    predictedPts: number[];
    actualPts: number[];
    mae: string;
  }
> = {
  live: {
    orders: '148',
    eta: '27.4 min',
    ontime: '92.4%',
    delay: '+4.6 min',
    mae: '2.1 min',
    predictedPts: [155, 112, 88, 142, 118, 94, 148],
    actualPts: [162, 105, 96, 136, 126, 88, 154],
    zones: [
      {
        name: 'Old Navapur',
        status: 'Low',
        eta: '24 min',
        note: 'Alleyway shortcuts',
        cardBg: 'bg-emerald-tint border-emerald-green',
        badgeBg: 'bg-soft-cream text-emerald-deep',
        heat: ['bg-emerald-green', 'bg-emerald-green', 'bg-sunset-amber', 'bg-emerald-green'],
      },
      {
        name: 'Tech Park',
        status: 'Moderate',
        eta: '29 min',
        note: '+3.2 min gate wait',
        cardBg: 'bg-amber-tint border-light-outline-variant',
        badgeBg: 'bg-soft-cream text-light-primary',
        heat: ['bg-emerald-green', 'bg-sunset-amber', 'bg-sunset-orange', 'bg-sunset-amber'],
      },
      {
        name: 'Station Road',
        status: 'Heavy',
        eta: '34 min',
        note: '+6.8 min signal jam',
        cardBg: 'bg-light-surface-container border-light-outline-variant',
        badgeBg: 'bg-deep-charcoal text-soft-cream',
        heat: ['bg-sunset-amber', 'bg-sunset-orange', 'bg-light-primary', 'bg-sunset-orange'],
      },
      {
        name: 'University Area',
        status: 'Low',
        eta: '23 min',
        note: 'Fast EV loop',
        cardBg: 'bg-emerald-tint border-emerald-green',
        badgeBg: 'bg-soft-cream text-emerald-deep',
        heat: ['bg-emerald-green', 'bg-emerald-green', 'bg-emerald-green', 'bg-sunset-amber'],
      },
    ],
  },
  lunch: {
    orders: '214',
    eta: '29.8 min',
    ontime: '90.1%',
    delay: '+6.2 min',
    mae: '2.3 min',
    predictedPts: [148, 96, 74, 130, 112, 82, 136],
    actualPts: [152, 88, 82, 124, 120, 78, 144],
    zones: [
      {
        name: 'Old Navapur',
        status: 'Moderate',
        eta: '27 min',
        note: 'Lunch peak alley use',
        cardBg: 'bg-amber-tint border-light-outline-variant',
        badgeBg: 'bg-soft-cream text-light-primary',
        heat: ['bg-emerald-green', 'bg-sunset-amber', 'bg-sunset-orange', 'bg-emerald-green'],
      },
      {
        name: 'Tech Park',
        status: 'Heavy',
        eta: '33 min',
        note: '+5.1 min security queue',
        cardBg: 'bg-light-surface-container border-light-outline-variant',
        badgeBg: 'bg-deep-charcoal text-soft-cream',
        heat: ['bg-sunset-amber', 'bg-sunset-orange', 'bg-light-primary', 'bg-sunset-amber'],
      },
      {
        name: 'Station Road',
        status: 'Heavy',
        eta: '37 min',
        note: '+8.4 min crossing wait',
        cardBg: 'bg-light-surface-container border-light-outline-variant',
        badgeBg: 'bg-deep-charcoal text-soft-cream',
        heat: ['bg-sunset-orange', 'bg-light-primary', 'bg-light-primary', 'bg-sunset-orange'],
      },
      {
        name: 'University Area',
        status: 'Low',
        eta: '25 min',
        note: 'Dedicated hostel drop',
        cardBg: 'bg-emerald-tint border-emerald-green',
        badgeBg: 'bg-soft-cream text-emerald-deep',
        heat: ['bg-emerald-green', 'bg-sunset-amber', 'bg-emerald-green', 'bg-emerald-green'],
      },
    ],
  },
  day: {
    orders: '1,420',
    eta: '26.1 min',
    ontime: '93.8%',
    delay: '+3.9 min',
    mae: '1.9 min',
    predictedPts: [165, 118, 96, 148, 124, 102, 156],
    actualPts: [170, 112, 102, 142, 130, 96, 160],
    zones: [
      {
        name: 'Old Navapur',
        status: 'Low',
        eta: '22 min',
        note: 'Best daily calibration',
        cardBg: 'bg-emerald-tint border-emerald-green',
        badgeBg: 'bg-soft-cream text-emerald-deep',
        heat: ['bg-emerald-green', 'bg-emerald-green', 'bg-emerald-green', 'bg-emerald-green'],
      },
      {
        name: 'Tech Park',
        status: 'Moderate',
        eta: '27 min',
        note: '24h average flow',
        cardBg: 'bg-amber-tint border-light-outline-variant',
        badgeBg: 'bg-soft-cream text-light-primary',
        heat: ['bg-emerald-green', 'bg-sunset-amber', 'bg-sunset-amber', 'bg-emerald-green'],
      },
      {
        name: 'Station Road',
        status: 'Moderate',
        eta: '31 min',
        note: 'Night clears rapidly',
        cardBg: 'bg-amber-tint border-light-outline-variant',
        badgeBg: 'bg-soft-cream text-light-primary',
        heat: ['bg-sunset-amber', 'bg-sunset-orange', 'bg-sunset-amber', 'bg-emerald-green'],
      },
      {
        name: 'University Area',
        status: 'Low',
        eta: '21 min',
        note: 'Fastest 24h corridor',
        cardBg: 'bg-emerald-tint border-emerald-green',
        badgeBg: 'bg-soft-cream text-emerald-deep',
        heat: ['bg-emerald-green', 'bg-emerald-green', 'bg-sunset-amber', 'bg-emerald-green'],
      },
    ],
  },
};

const X_LABELS = ['10 AM', '12 PM', '2 PM', '4 PM', '6 PM', '8 PM', '10 PM'];
const X_COORDS = [90, 225, 360, 495, 630, 765, 900];

const KITCHEN_BOTTLENECKS = [
  { name: '1. Royal Biryani House', min: '18.5 min', width: '92%', color: 'bg-sunset-orange' },
  { name: '2. Navapur Spice Kitchen', min: '16.2 min', width: '81%', color: 'bg-sunset-amber' },
  { name: '3. Cafe & Fast Food Hub', min: '13.8 min', width: '69%', color: 'bg-deep-charcoal' },
  { name: '4. Tandoor Express', min: '12.4 min', width: '62%', color: 'bg-emerald-green' },
  { name: '5. Campus Bowl Co.', min: '10.9 min', width: '54%', color: 'bg-emerald-deep' },
];

export function CityAnalyticsPage() {
  const [windowKey, setWindowKey] = useState<WindowKey>('live');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const data = WINDOW_DATA[windowKey];

  const yToMin = (y: number) => Math.round((40 - (y - 40) / 6) * 10) / 10;

  return (
    <div className="flex flex-col gap-6">
      {/* Header & KPI Strip */}
      <section className="rounded-2xl bg-soft-cream p-6 md:p-8 shadow-2xl flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-tint border border-emerald-green text-emerald-deep w-fit">
              <BarChart3 className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="font-label text-xs font-semibold">
                Citywide Telemetry · Navapur
              </span>
            </span>
            <h1 className="font-display text-3xl md:text-[44px] leading-tight font-extrabold text-deep-charcoal">
              Navapur Live City Analytics
            </h1>
            <p className="text-sm text-light-on-surface-variant max-w-prose">
              Real-time zone congestion, kitchen prep bottlenecks, and predicted-vs-actual ETA calibration across Navapur.
            </p>
          </div>

          <div
            className="flex items-center gap-1 bg-light-surface-container-low p-1.5 rounded-xl border border-light-outline-variant"
            role="group"
            aria-label="Analytics Window"
          >
            {(
              [
                { id: 'live', label: 'Live Now' },
                { id: 'lunch', label: 'Lunch Rush' },
                { id: 'day', label: '24h Summary' },
              ] as { id: WindowKey; label: string }[]
            ).map((btn) => {
              const active = windowKey === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => setWindowKey(btn.id)}
                  className={`px-3.5 py-2 rounded-lg font-label text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-deep-charcoal text-soft-cream'
                      : 'text-light-on-surface-variant hover:bg-soft-cream'
                  }`}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 4 KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
          <article className="rounded-xl bg-light-surface-container-low border border-light-outline-variant p-5 flex flex-col justify-between gap-3 h-full">
            <div className="flex items-center justify-between">
              <span className="font-label text-xs font-semibold text-light-on-surface-variant">
                Total Active Orders
              </span>
              <ShoppingBag className="w-4 h-4 text-sunset-orange" aria-hidden="true" />
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-headline text-2xl font-extrabold text-deep-charcoal tabular-nums">
                {data.orders}
              </span>
              <span className="font-label text-[11px] font-semibold text-light-primary tabular-nums">
                +12% vs avg
              </span>
            </div>
          </article>

          <article className="rounded-xl bg-light-surface-container-low border border-light-outline-variant p-5 flex flex-col justify-between gap-3 h-full">
            <div className="flex items-center justify-between">
              <span className="font-label text-xs font-semibold text-light-on-surface-variant">
                Average City ETA
              </span>
              <Clock className="w-4 h-4 text-deep-charcoal" aria-hidden="true" />
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-headline text-2xl font-extrabold text-deep-charcoal tabular-nums">
                {data.eta}
              </span>
              <span className="font-label text-[11px] font-semibold text-emerald-deep tabular-nums">
                -1.8 min
              </span>
            </div>
          </article>

          <article className="rounded-xl bg-emerald-tint border border-emerald-green p-5 flex flex-col justify-between gap-3 h-full">
            <div className="flex items-center justify-between">
              <span className="font-label text-xs font-semibold text-emerald-deep">
                On-Time Rate
              </span>
              <ShieldCheck className="w-4 h-4 text-emerald-deep" aria-hidden="true" />
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-headline text-2xl font-extrabold text-emerald-deep tabular-nums">
                {data.ontime}
              </span>
              <span className="font-label text-[11px] font-semibold text-emerald-deep">
                Target 90%
              </span>
            </div>
          </article>

          <article className="rounded-xl bg-deep-charcoal text-soft-cream p-5 flex flex-col justify-between gap-3 h-full">
            <div className="flex items-center justify-between">
              <span className="font-label text-xs font-semibold text-sunset-amber">
                Peak Hour Delay
              </span>
              <TrendingUp className="w-4 h-4 text-sunset-amber" aria-hidden="true" />
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-headline text-2xl font-extrabold text-soft-cream tabular-nums">
                {data.delay}
              </span>
              <span className="font-label text-[11px] font-semibold text-light-outline-variant tabular-nums">
                1:00–2:30 PM
              </span>
            </div>
          </article>
        </div>
      </section>

      {/* Heatmap + Kitchen Bottleneck Chart */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <article className="lg:col-span-7 rounded-2xl bg-soft-cream p-6 md:p-8 shadow-2xl flex flex-col gap-5 h-full">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-col gap-1">
              <h2 className="font-headline text-xl font-bold text-deep-charcoal">
                Navapur Zone Delay Heatmap
              </h2>
              <p className="text-sm text-light-on-surface-variant">
                Average delivery minutes and live traffic pressure across core zones.
              </p>
            </div>
            <span className="font-label text-xs font-semibold text-light-on-surface-variant">
              4 Zones Active
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {data.zones.map((zone) => (
              <div
                key={zone.name}
                className={`rounded-xl border p-4 flex flex-col gap-2.5 ${zone.cardBg}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-headline text-sm font-bold text-deep-charcoal">
                    {zone.name}
                  </span>
                  <span
                    className={`font-label text-[11px] font-semibold px-2 py-0.5 rounded-full ${zone.badgeBg}`}
                  >
                    Traffic: {zone.status}
                  </span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="font-headline text-2xl font-extrabold text-deep-charcoal tabular-nums">
                    {zone.eta}
                  </span>
                  <span className="font-label text-[11px] font-semibold text-light-on-surface-variant">
                    {zone.note}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1.5 pt-1">
                  {zone.heat.map((color, idx) => (
                    <div key={idx} className={`h-2.5 rounded-sm ${color}`} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </article>

        <article className="lg:col-span-5 rounded-2xl bg-soft-cream p-6 md:p-8 shadow-2xl flex flex-col gap-5 h-full">
          <div className="flex flex-col gap-1">
            <h2 className="font-headline text-xl font-bold text-deep-charcoal">
              Restaurant Prep Bottleneck Chart
            </h2>
            <p className="text-sm text-light-on-surface-variant">
              Top 5 Navapur kitchens by average prep wait time.
            </p>
          </div>

          <div className="flex flex-col gap-4 pt-1">
            {KITCHEN_BOTTLENECKS.map((item) => (
              <div key={item.name} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-label text-xs font-semibold text-deep-charcoal">
                    {item.name}
                  </span>
                  <span className="font-label text-xs font-semibold text-light-primary tabular-nums">
                    {item.min}
                  </span>
                </div>
                <div className="w-full h-3 rounded-full bg-light-surface-container overflow-hidden">
                  <div
                    className={`h-full rounded-full ${item.color} transition-all duration-300`}
                    style={{ width: item.width }}
                  />
                </div>
              </div>
            ))}
          </div>
        </article>
      </section>

      {/* Predicted vs Actual Line Chart */}
      <section className="rounded-2xl bg-soft-cream p-6 md:p-8 shadow-2xl flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="font-headline text-2xl font-extrabold text-deep-charcoal">
              Predicted vs Actual ETA
            </h2>
            <p className="text-sm text-light-on-surface-variant">
              Hover any hour marker to compare NavaDrop predictions against doorstep arrival times.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5 text-deep-charcoal">
              <span className="w-3 h-3 rounded-full bg-sunset-orange inline-block" />
              <span>Predicted ETA</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-deep-charcoal">
              <span className="w-3 h-3 rounded-full bg-deep-charcoal inline-block" />
              <span>Actual ETA</span>
            </span>
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-tint border border-emerald-green text-emerald-deep tabular-nums">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>MAE: {data.mae}</span>
            </span>
          </div>
        </div>

        <div className="rounded-xl bg-light-surface-container-low border border-light-outline-variant p-4 overflow-x-auto">
          <svg
            viewBox="0 0 960 280"
            className="w-full min-w-[600px] h-auto"
            role="img"
            aria-label={`Line chart comparing Predicted ETA and Actual ETA across the day with MAE ${data.mae}`}
          >
            {/* Grid Lines */}
            {[40, 100, 160, 220].map((y, idx) => (
              <g key={y}>
                <line
                  x1="60"
                  y1={y}
                  x2="920"
                  y2={y}
                  stroke="#E4BEB3"
                  strokeDasharray={idx < 3 ? '4 4' : undefined}
                />
                <text
                  x="45"
                  y={y + 4}
                  textAnchor="end"
                  fontFamily="Inter, sans-serif"
                  fontSize="12"
                  fill="#5B4038"
                >
                  {40 - idx * 10}m
                </text>
              </g>
            ))}

            {/* X-Axis Labels */}
            {X_LABELS.map((label, i) => (
              <text
                key={label}
                x={X_COORDS[i]}
                y="248"
                textAnchor="middle"
                fontFamily="Inter, sans-serif"
                fontSize="12"
                fill="#5B4038"
              >
                {label}
              </text>
            ))}

            {/* Predicted Line */}
            <polyline
              fill="none"
              stroke="#FF5A1F"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={data.predictedPts.map((y, i) => `${X_COORDS[i]},${y}`).join(' ')}
            />

            {/* Actual Line */}
            <polyline
              fill="none"
              stroke="#1E1E24"
              strokeWidth="3.5"
              strokeDasharray="6 4"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={data.actualPts.map((y, i) => `${X_COORDS[i]},${y}`).join(' ')}
            />

            {/* Interactive Hover Points */}
            {X_COORDS.map((x, i) => {
              const py = data.predictedPts[i];
              const ay = data.actualPts[i];
              const isHovered = hoveredIdx === i;
              return (
                <g
                  key={x}
                  onMouseEnter={() => setHoveredIdx(i)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  className="cursor-pointer"
                >
                  <rect x={x - 40} y={30} width={80} height={200} fill="transparent" />
                  <circle cx={x} cy={ay} r={isHovered ? 6 : 4} fill="#1E1E24" />
                  <circle cx={x} cy={py} r={isHovered ? 7 : 5} fill="#FF5A1F" stroke="#FFFDF9" strokeWidth="2" />
                  {isHovered && (
                    <g transform={`translate(${Math.min(760, Math.max(80, x - 75))}, ${Math.max(12, Math.min(py, ay) - 56)})`}>
                      <rect width="150" height="44" rx="10" fill="#1E1E24" />
                      <text x="12" y="18" fontFamily="Inter, sans-serif" fontSize="11" fontWeight="600" fill="#FF9F43">
                        {X_LABELS[i]}
                      </text>
                      <text x="12" y="34" fontFamily="Inter, sans-serif" fontSize="11" fontWeight="600" fill="#FFFDF9">
                        Pred {yToMin(py)}m · Act {yToMin(ay)}m
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      </section>
    </div>
  );
}
