import { useState } from 'react';
import {
  BrainCircuit,
  Gauge,
  ShieldCheck,
  Zap,
  Radio,
  Network,
  GitBranch,
  Lightbulb,
  Store,
  Route,
  Bike,
  CloudRain,
} from 'lucide-react';
import { RiderProfile } from '../data/navadropData';

interface AiArchitecturePageProps {
  activeRider: RiderProfile;
}

type QuantileKey = 'p10' | 'p50' | 'p90';

const QUANTILE_DATA: Record<
  QuantileKey,
  {
    badge: string;
    desc: string;
    weights: { label: string; pct: number; color: string }[];
  }
> = {
  p10: {
    badge: 'P10 = 26 min',
    desc: 'Optimistic lower bound: zero signal wait, alleyway bypass active, and fast kitchen handoff.',
    weights: [
      { label: 'Kitchen Prep Queue & Item Count', pct: 38, color: 'bg-sunset-orange' },
      { label: 'Rider Cruising Speed', pct: 27, color: 'bg-emerald-green' },
      { label: 'Navapur Signal & Alleyway Graph', pct: 21, color: 'bg-sunset-amber' },
      { label: 'Handover & Packaging Latency', pct: 10, color: 'bg-deep-charcoal' },
      { label: 'Hyper-Local Rain & Monsoon Buffer', pct: 4, color: 'bg-light-primary' },
    ],
  },
  p50: {
    badge: 'P50 = 28 min',
    desc: 'Typical delivery median: Cafe & Fast Food (3 items) to Old Navapur (3.4 km) during Lunch Rush.',
    weights: [
      { label: 'Kitchen Prep Queue & Item Count', pct: 34, color: 'bg-sunset-orange' },
      { label: 'Navapur Signal & Alleyway Graph', pct: 28, color: 'bg-sunset-amber' },
      { label: 'Rider Cruising Speed', pct: 21, color: 'bg-emerald-green' },
      { label: 'Handover & Packaging Latency', pct: 10, color: 'bg-deep-charcoal' },
      { label: 'Hyper-Local Rain & Monsoon Buffer', pct: 7, color: 'bg-light-primary' },
    ],
  },
  p90: {
    badge: 'P90 = 31 min',
    desc: 'Conservative upper bound: accounts for signal cycle misses and peak lunch-hour batching.',
    weights: [
      { label: 'Navapur Signal & Alleyway Graph', pct: 35, color: 'bg-sunset-amber' },
      { label: 'Kitchen Prep Queue & Item Count', pct: 30, color: 'bg-sunset-orange' },
      { label: 'Hyper-Local Rain & Monsoon Buffer', pct: 14, color: 'bg-light-primary' },
      { label: 'Rider Cruising Speed', pct: 13, color: 'bg-emerald-green' },
      { label: 'Handover & Packaging Latency', pct: 8, color: 'bg-deep-charcoal' },
    ],
  },
};

export function AiArchitecturePage({ activeRider }: AiArchitecturePageProps) {
  const [quantile, setQuantile] = useState<QuantileKey>('p50');
  const qData = QUANTILE_DATA[quantile];

  return (
    <div className="flex flex-col gap-6">
      {/* Architecture Hero & Benchmarks */}
      <section className="rounded-2xl bg-soft-cream p-6 md:p-8 shadow-2xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 flex flex-col items-start gap-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-tint border border-emerald-green text-emerald-deep">
            <BrainCircuit className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="font-label text-xs font-semibold">
              Quantile GBDT + Navapur Graph Engine
            </span>
          </span>

          <h1 className="font-display text-3xl md:text-[44px] leading-tight font-extrabold text-deep-charcoal text-balance">
            AI Model Architecture &amp; Data Sources
          </h1>

          <p className="text-base text-light-on-surface-variant max-w-prose leading-relaxed">
            Instead of guessing a single average minute, NavaDrop fuses four live Navapur telemetry streams into a calibrated P10–P90 prediction interval with full bottleneck explainability.
          </p>
        </div>

        <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-3">
          <div className="rounded-xl bg-deep-charcoal text-soft-cream p-4 flex items-center justify-between">
            <div className="flex flex-col">
              <span className="font-label text-xs font-semibold text-sunset-amber">
                Mean Absolute Error
              </span>
              <span className="font-headline text-2xl font-extrabold tabular-nums">±1.8 min</span>
            </div>
            <Gauge className="w-7 h-7 text-sunset-amber" aria-hidden="true" />
          </div>

          <div className="rounded-xl bg-emerald-tint border border-emerald-green text-deep-charcoal p-4 flex items-center justify-between">
            <div className="flex flex-col">
              <span className="font-label text-xs font-semibold text-emerald-deep">
                Interval Coverage (P10–P90)
              </span>
              <span className="font-headline text-2xl font-extrabold text-emerald-deep tabular-nums">
                92.4%
              </span>
            </div>
            <ShieldCheck className="w-7 h-7 text-emerald-deep" aria-hidden="true" />
          </div>

          <div className="rounded-xl bg-light-surface-container-low border border-light-outline-variant text-deep-charcoal p-4 flex items-center justify-between">
            <div className="flex flex-col">
              <span className="font-label text-xs font-semibold text-light-on-surface-variant">
                Edge Inference Latency
              </span>
              <span className="font-headline text-2xl font-extrabold tabular-nums">14 ms</span>
            </div>
            <Zap className="w-7 h-7 text-sunset-orange" aria-hidden="true" />
          </div>
        </div>
      </section>

      {/* 4-Stage Pipeline */}
      <section className="rounded-2xl bg-soft-cream p-6 md:p-8 shadow-2xl flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <h2 className="font-headline text-2xl font-extrabold text-deep-charcoal">
            4-Stage Prediction Pipeline
          </h2>
          <p className="text-sm text-light-on-surface-variant">
            How raw order, kitchen, rider, and street signals become an actionable ETA confidence range.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
          {[
            {
              stage: 'Stage 1',
              title: 'Telemetry Ingestion',
              desc: 'Streams live order size, restaurant POS queue depth, rider GPS velocity, and Navapur signal density.',
              icon: Radio,
              iconBg: 'bg-light-primary text-white',
              labelColor: 'text-light-primary',
            },
            {
              stage: 'Stage 2',
              title: 'Graph Feature Store',
              desc: 'Computes Old Navapur alleyway shortcut weights, rolling 15-minute kitchen load, and rain friction.',
              icon: Network,
              iconBg: 'bg-deep-charcoal text-soft-cream',
              labelColor: 'text-deep-charcoal',
            },
            {
              stage: 'Stage 3',
              title: 'Quantile GBDT',
              desc: 'LightGBM + CatBoost ensemble predicts P10 optimistic, P50 median, and P90 upper-bound delivery minutes.',
              icon: GitBranch,
              iconBg: 'bg-emerald-deep text-soft-cream',
              labelColor: 'text-emerald-deep',
            },
            {
              stage: 'Stage 4',
              title: 'SHAP & Optimizer',
              desc: 'Attributes minutes across Prep, Traffic, Handover, and Weather, then recommends the fastest rider shortcut.',
              icon: Lightbulb,
              iconBg: 'bg-sunset-orange text-deep-charcoal',
              labelColor: 'text-light-primary',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.stage}
                className="rounded-xl bg-light-surface-container-low border border-light-outline-variant p-5 flex flex-col gap-3 h-full"
              >
                <div className="flex items-center justify-between">
                  <span className={`w-10 h-10 rounded-lg ${item.iconBg} flex items-center justify-center`}>
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <span className={`font-label text-xs font-semibold ${item.labelColor}`}>
                    {item.stage}
                  </span>
                </div>
                <h3 className="font-headline text-base font-bold text-deep-charcoal">
                  {item.title}
                </h3>
                <p className="text-sm text-light-on-surface-variant">{item.desc}</p>
              </article>
            );
          })}
        </div>
      </section>

      {/* Interactive SHAP Feature Importance */}
      <section className="rounded-2xl bg-soft-cream p-6 md:p-8 shadow-2xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="font-headline text-2xl font-extrabold text-deep-charcoal">
              Feature Attribution
            </h2>
            <p className="text-sm text-light-on-surface-variant">
              Switch quantile targets to inspect how feature weights shift under normal vs. rush-hour conditions.
            </p>
          </div>

          <div
            className="grid grid-cols-3 gap-1 bg-light-surface-container-low p-1.5 rounded-xl border border-light-outline-variant"
            role="group"
            aria-label="Quantile Target"
          >
            {(
              [
                { id: 'p10', label: 'P10 Fast' },
                { id: 'p50', label: 'P50 Median' },
                { id: 'p90', label: 'P90 Safe' },
              ] as { id: QuantileKey; label: string }[]
            ).map((btn) => {
              const active = quantile === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => setQuantile(btn.id)}
                  className={`px-3 py-2 rounded-lg font-label text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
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

          <div className="rounded-xl bg-deep-charcoal text-soft-cream p-5 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-xs font-semibold text-sunset-amber">
                Live Sample Trace
              </span>
              <span className="font-label text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-tint text-emerald-deep tabular-nums">
                {qData.badge}
              </span>
            </div>
            <p className="text-sm text-light-outline-variant">
              {qData.desc} Active profile: {activeRider.name} ({activeRider.speed} km/h).
            </p>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-xl bg-light-surface-container-low border border-light-outline-variant p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="font-headline text-lg font-bold text-deep-charcoal">
              SHAP Feature Weights
            </h3>
            <span className="font-label text-xs font-semibold text-light-on-surface-variant">
              Normalized % Impact
            </span>
          </div>

          <div className="flex flex-col gap-4">
            {qData.weights.map((item) => (
              <div key={item.label} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-label text-xs font-semibold text-deep-charcoal">
                    {item.label}
                  </span>
                  <span className="font-label text-xs font-semibold text-deep-charcoal tabular-nums">
                    {item.pct}%
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-light-surface-container overflow-hidden">
                  <div
                    className={`h-full rounded-full ${item.color} transition-all duration-300`}
                    style={{ width: `${item.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Hyper-Local Data Sources */}
      <section className="rounded-2xl bg-soft-cream p-6 md:p-8 shadow-2xl flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <h2 className="font-headline text-2xl font-extrabold text-deep-charcoal">
            Navapur Data Sources
          </h2>
          <p className="text-sm text-light-on-surface-variant">
            Four domain-specific datasets powering real-time feature extraction.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
          {[
            {
              title: 'Restaurant & Kitchen POS',
              desc: 'Tracks category-specific prep curves (Cafe, Biryani, Cloud Kitchen), concurrent ticket queue depth, and item batching overhead.',
              meta: 'Refresh: Every 30s · 14 Features',
              icon: Store,
              iconBg: 'bg-light-primary text-white',
              metaColor: 'text-light-primary',
            },
            {
              title: 'Navapur Road & Signal Graph',
              desc: 'Models 42 hyper-local intersections, Old Navapur two-wheeler shortcuts, and time-of-day congestion multipliers.',
              meta: 'Refresh: Every 60s · 18 Features',
              icon: Route,
              iconBg: 'bg-emerald-deep text-soft-cream',
              metaColor: 'text-emerald-deep',
            },
            {
              title: 'Rider Squad Speed Telemetry',
              desc: 'Captures individual cruising velocity (24–29 km/h), zone familiarity, and historical on-time handover consistency.',
              meta: 'Refresh: Real-time · 9 Features',
              icon: Bike,
              iconBg: 'bg-deep-charcoal text-soft-cream',
              metaColor: 'text-deep-charcoal',
            },
            {
              title: 'Micro-Climate & Weather Buffer',
              desc: 'Applies calibrated safety margins for Clear, Light Rain, and Monsoon conditions to prevent late-arrival surprises.',
              meta: 'Refresh: Every 5m · 6 Features',
              icon: CloudRain,
              iconBg: 'bg-sunset-orange text-deep-charcoal',
              metaColor: 'text-light-primary',
            },
          ].map((source) => {
            const Icon = source.icon;
            return (
              <article
                key={source.title}
                className="rounded-xl bg-light-surface-container-low border border-light-outline-variant p-5 flex items-start gap-4 h-full"
              >
                <div className={`w-12 h-12 rounded-xl ${source.iconBg} flex items-center justify-center shrink-0`}>
                  <Icon className="w-6 h-6" aria-hidden="true" />
                </div>
                <div className="flex flex-col gap-1">
                  <h3 className="font-headline text-base font-bold text-deep-charcoal">
                    {source.title}
                  </h3>
                  <p className="text-sm text-light-on-surface-variant">{source.desc}</p>
                  <span className={`font-label text-xs font-semibold pt-1 tabular-nums ${source.metaColor}`}>
                    {source.meta}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
