import { useState } from 'react';
import { Truck, Search, ArrowRight } from 'lucide-react';
import { DispatchOrder, RiderProfile } from '../data/navadropData';

interface OrderHistoryPageProps {
  orders: DispatchOrder[];
  riders: RiderProfile[];
  onInspectOrder: (order: DispatchOrder) => void;
  onClearLogged?: () => void;
}

export function OrderHistoryPage({
  orders,
  riders,
  onInspectOrder,
  onClearLogged,
}: OrderHistoryPageProps) {
  const [trafficFilter, setTrafficFilter] = useState('all');
  const [weatherFilter, setWeatherFilter] = useState('all');
  const [riderFilter, setRiderFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const loggedCount = orders.filter((o) => o.isLoggedPrediction).length;

  const riderNames = Array.from(
    new Set([...orders.map((o) => o.rider), ...riders.map((r) => r.name)])
  );

  const filtered = orders.filter((o) => {
    const q = searchQuery.trim().toLowerCase();
    const matchSearch =
      !q ||
      o.id.toLowerCase().includes(q) ||
      o.restaurant.toLowerCase().includes(q) ||
      o.zone.toLowerCase().includes(q) ||
      o.rider.toLowerCase().includes(q);
    return (
      matchSearch &&
      (trafficFilter === 'all' || o.traffic === trafficFilter) &&
      (weatherFilter === 'all' || o.weather === weatherFilter) &&
      (riderFilter === 'all' || o.rider === riderFilter)
    );
  });

  const handleReset = () => {
    setTrafficFilter('all');
    setWeatherFilter('all');
    setRiderFilter('all');
    setSearchQuery('');
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header & Filter Bar */}
      <section className="rounded-2xl bg-soft-cream p-6 md:p-8 shadow-2xl flex flex-col gap-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex flex-col gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-tint border border-emerald-green text-emerald-deep w-fit">
              <Truck className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="font-label text-xs font-semibold">
                Live Navapur Dispatch Log · Saved Locally
              </span>
            </span>
            <h1 className="font-display text-3xl md:text-[44px] leading-tight font-extrabold text-deep-charcoal">
              Smart Dispatch &amp; Order History
            </h1>
            <p className="text-sm text-light-on-surface-variant max-w-prose">
              Monitor completed and in-transit Navapur deliveries, rider shortcut savings, and every live prediction logged from the ETA Predictor ({loggedCount} logged this session).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {loggedCount > 0 && onClearLogged && (
              <button
                type="button"
                onClick={onClearLogged}
                className="px-3.5 py-2.5 rounded-xl bg-light-surface-container-low border border-light-outline-variant text-deep-charcoal text-xs font-semibold hover:bg-light-error-container hover:text-light-error transition-colors cursor-pointer"
              >
                Clear Logged ({loggedCount})
              </button>
            )}
            <div className="rounded-xl bg-emerald-tint border border-emerald-green px-4 py-2.5 flex flex-col">
              <span className="font-label text-[11px] font-semibold text-emerald-deep">
                Avg Shortcut Savings
              </span>
              <span className="font-headline text-lg font-extrabold text-deep-charcoal tabular-nums">
                -3.5 min / order
              </span>
            </div>
            <div className="rounded-xl bg-deep-charcoal text-soft-cream px-4 py-2.5 flex flex-col">
              <span className="font-label text-[11px] font-semibold text-sunset-amber">
                Calibration Accuracy
              </span>
              <span className="font-headline text-lg font-extrabold tabular-nums">
                92.4% On-Time
              </span>
            </div>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="rounded-xl bg-light-surface-container-low border border-light-outline-variant p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
          <label className="flex flex-col gap-1">
            <span className="font-label text-xs font-semibold text-deep-charcoal">
              Search Orders
            </span>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-light-outline absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Order ID, zone..."
                className="w-full rounded-lg border border-light-outline-variant bg-white pl-8 pr-3 py-2 text-sm text-deep-charcoal focus:border-sunset-orange focus:outline-none focus:ring-2 focus:ring-sunset-orange/40"
              />
            </div>
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-label text-xs font-semibold text-deep-charcoal">
              Traffic
            </span>
            <select
              value={trafficFilter}
              onChange={(e) => setTrafficFilter(e.target.value)}
              className="w-full rounded-lg border border-light-outline-variant bg-white px-3 py-2 text-sm text-deep-charcoal focus:border-sunset-orange focus:outline-none focus:ring-2 focus:ring-sunset-orange/40"
            >
              <option value="all">All Traffic</option>
              <option value="Low">Low</option>
              <option value="Moderate">Moderate</option>
              <option value="Heavy">Heavy</option>
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-label text-xs font-semibold text-deep-charcoal">
              Weather
            </span>
            <select
              value={weatherFilter}
              onChange={(e) => setWeatherFilter(e.target.value)}
              className="w-full rounded-lg border border-light-outline-variant bg-white px-3 py-2 text-sm text-deep-charcoal focus:border-sunset-orange focus:outline-none focus:ring-2 focus:ring-sunset-orange/40"
            >
              <option value="all">All Weather</option>
              <option value="Clear">Clear</option>
              <option value="Light Rain">Light Rain</option>
              <option value="Monsoon">Monsoon</option>
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-label text-xs font-semibold text-deep-charcoal">
              Rider
            </span>
            <select
              value={riderFilter}
              onChange={(e) => setRiderFilter(e.target.value)}
              className="w-full rounded-lg border border-light-outline-variant bg-white px-3 py-2 text-sm text-deep-charcoal focus:border-sunset-orange focus:outline-none focus:ring-2 focus:ring-sunset-orange/40"
            >
              <option value="all">All Riders</option>
              {riderNames.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </label>

          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-xs font-semibold text-light-on-surface-variant tabular-nums whitespace-nowrap">
              {filtered.length} of {orders.length}
            </span>
            <button
              type="button"
              onClick={handleReset}
              className="px-4 py-2 rounded-lg bg-soft-cream border border-light-outline-variant text-deep-charcoal font-label text-xs font-semibold hover:bg-light-surface-container transition-colors cursor-pointer whitespace-nowrap"
            >
              Reset
            </button>
          </div>
        </div>
      </section>

      {/* Orders Table */}
      <section className="rounded-2xl bg-soft-cream p-6 md:p-8 shadow-2xl flex flex-col gap-4">
        <div className="rounded-xl border border-light-outline-variant overflow-x-auto bg-white">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
              <tr>
                <th className="px-4 py-3.5 font-label text-xs font-semibold text-deep-charcoal whitespace-nowrap">
                  Order &amp; Zone
                </th>
                <th className="px-4 py-3.5 font-label text-xs font-semibold text-deep-charcoal whitespace-nowrap">
                  Status
                </th>
                <th className="px-4 py-3.5 font-label text-xs font-semibold text-deep-charcoal whitespace-nowrap">
                  Rider Squad
                </th>
                <th className="px-4 py-3.5 font-label text-xs font-semibold text-deep-charcoal whitespace-nowrap">
                  Conditions
                </th>
                <th className="px-4 py-3.5 font-label text-xs font-semibold text-deep-charcoal whitespace-nowrap">
                  Predicted vs Actual
                </th>
                <th className="px-4 py-3.5 font-label text-xs font-semibold text-deep-charcoal whitespace-nowrap">
                  Time Saved
                </th>
                <th className="px-4 py-3.5 font-label text-xs font-semibold text-deep-charcoal text-right whitespace-nowrap">
                  Track
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-10 text-center text-sm text-light-on-surface-variant"
                  >
                    No orders match the selected filters. Try resetting to view all Navapur deliveries.
                  </td>
                </tr>
              ) : (
                filtered.map((order) => {
                  const isTransit = order.status === 'In Transit';
                  return (
                    <tr
                      key={order.id}
                      onClick={() => onInspectOrder(order)}
                      className="hover:bg-light-surface-container-low transition-colors cursor-pointer"
                    >
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div className="font-label text-sm font-semibold text-deep-charcoal tabular-nums">
                          {order.id} · {order.restaurant}
                          {order.isLoggedPrediction && (
                            <span className="ml-2 font-label text-[11px] font-semibold text-light-primary">
                              (Logged)
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-light-on-surface-variant">{order.zone}</div>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span
                          className={`font-label text-xs font-semibold ${
                            isTransit ? 'text-light-primary' : 'text-emerald-deep'
                          }`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-8 h-8 rounded-full ${order.badgeBg} text-white flex items-center justify-center font-label text-xs font-bold shrink-0`}
                          >
                            {order.initials}
                          </span>
                          <span className="font-label text-sm font-semibold text-deep-charcoal">
                            {order.rider}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-xs text-deep-charcoal">
                        {order.traffic} · <span className="text-light-on-surface-variant">{order.weather}</span>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div className="font-label text-sm font-semibold text-deep-charcoal tabular-nums">
                          {order.predicted}
                        </div>
                        <div className="text-xs font-semibold text-emerald-deep tabular-nums">
                          Actual: {order.actual}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className="font-label text-xs font-semibold text-emerald-deep tabular-nums">
                          {order.saved}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-light-primary">
                          <span>Open</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
