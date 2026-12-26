import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  INITIAL_BATCH_ROWS,
  INITIAL_ORDERS,
  INITIAL_RIDERS,
  TRAFFIC_LABEL,
  WEATHER_LABEL,
  BatchRow,
  DispatchOrder,
  PageRoute,
  PredictionState,
  RiderProfile,
  computePrediction,
} from './data/navadropData';
import { Navbar } from './components/Navbar';
import { CsvExportModal } from './components/CsvExportModal';
import { ProfileModal } from './components/ProfileModal';
import { LivePredictorPage } from './pages/LivePredictorPage';
import { LiveMapPage } from './pages/LiveMapPage';
import { RiderSquadPage } from './pages/RiderSquadPage';
import { CityAnalyticsPage } from './pages/CityAnalyticsPage';
import { OrderHistoryPage } from './pages/OrderHistoryPage';
import { BatchCsvPage } from './pages/BatchCsvPage';
import { AiArchitecturePage } from './pages/AiArchitecturePage';
import { CustomerTrackerPage } from './pages/CustomerTrackerPage';
import { RiderCompanionPage } from './pages/RiderCompanionPage';

const CUSTOM_RIDERS_STORAGE_KEY = 'navadrop_custom_riders_v1';
const LOGGED_ORDERS_STORAGE_KEY = 'navadrop_logged_orders_v1';

function loadInitialRiders(): RiderProfile[] {
  try {
    const raw = window.localStorage.getItem(CUSTOM_RIDERS_STORAGE_KEY);
    if (!raw) return INITIAL_RIDERS;
    const custom = JSON.parse(raw) as RiderProfile[];
    if (Array.isArray(custom) && custom.length > 0) {
      return [...INITIAL_RIDERS, ...custom.map((r) => ({ ...r, isCustom: true }))];
    }
  } catch {
    // ignore storage errors
  }
  return INITIAL_RIDERS;
}

function loadInitialOrders(): DispatchOrder[] {
  try {
    const raw = window.localStorage.getItem(LOGGED_ORDERS_STORAGE_KEY);
    if (!raw) return INITIAL_ORDERS;
    const logged = JSON.parse(raw) as DispatchOrder[];
    if (Array.isArray(logged) && logged.length > 0) {
      return [...logged, ...INITIAL_ORDERS];
    }
  } catch {
    // ignore storage errors
  }
  return INITIAL_ORDERS;
}

export default function App() {
  const [activeRoute, setActiveRoute] = useState<PageRoute>('predictor');
  const [riders, setRiders] = useState<RiderProfile[]>(loadInitialRiders);
  const [orders, setOrders] = useState<DispatchOrder[]>(loadInitialOrders);
  const [activeRiderId, setActiveRiderId] = useState<string>('abhilesh');
  const [selectedOrder, setSelectedOrder] = useState<DispatchOrder>(INITIAL_ORDERS[0]);
  const [batchRows, setBatchRows] = useState<BatchRow[]>(INITIAL_BATCH_ROWS);

  const [predictionState, setPredictionState] = useState<PredictionState>({
    restaurant: 'cafe',
    time: 'lunch',
    items: 3,
    distance: 3.4,
    traffic: 'low',
    weather: 'clear',
  });

  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [csvModal, setCsvModal] = useState<{
    open: boolean;
    title: string;
    description: string;
    filename: string;
    content: string;
  }>({
    open: false,
    title: 'Export CSV',
    description: '',
    filename: 'navadrop_export.csv',
    content: '',
  });

  const mapSnapshotRef = useRef({
    corridor: 'alley',
    traffic: 'clear',
    progress: 38,
    etaLabel: '26–31m',
  });

  const handleSyncMapSnapshot = useCallback(
    (corridor: string, traffic: string, progress: number, etaLabel: string) => {
      mapSnapshotRef.current = { corridor, traffic, progress, etaLabel };
    },
    []
  );

  useEffect(() => {
    const custom = riders.filter((r) => r.isCustom || r.id.startsWith('friend-'));
    try {
      window.localStorage.setItem(CUSTOM_RIDERS_STORAGE_KEY, JSON.stringify(custom));
    } catch {
      // ignore storage errors
    }
  }, [riders]);

  useEffect(() => {
    const logged = orders.filter((o) => o.isLoggedPrediction);
    try {
      window.localStorage.setItem(LOGGED_ORDERS_STORAGE_KEY, JSON.stringify(logged));
    } catch {
      // ignore storage errors
    }
  }, [orders]);

  const activeRider = useMemo(
    () => riders.find((r) => r.id === activeRiderId) || riders[0],
    [riders, activeRiderId]
  );

  const prediction = useMemo(
    () => computePrediction(predictionState, activeRider),
    [predictionState, activeRider]
  );

  const handleUpdatePrediction = (patch: Partial<PredictionState>) => {
    setPredictionState((prev) => ({ ...prev, ...patch }));
  };

  const handleAddRider = (name: string, zone: string, speed: number) => {
    const id = `friend-${Date.now()}`;
    const initials = name.slice(0, 2).toUpperCase();
    const newRider: RiderProfile = {
      id,
      name,
      role: zone,
      speed: Math.max(15, Math.min(45, speed)),
      onTime: 93,
      initials,
      badgeBg: 'bg-light-primary',
      vehicle: 'MH-39 Scooter',
      rating: 4.8,
      isCustom: true,
    };
    setRiders((prev) => [...prev, newRider]);
    setActiveRiderId(id);
  };

  const handleRemoveRider = (id: string) => {
    setRiders((prev) => prev.filter((r) => r.id !== id));
    if (activeRiderId === id) {
      setActiveRiderId('abhilesh');
    }
  };

  const handleLogPrediction = () => {
    const nextNum = 2050 + orders.filter((o) => o.isLoggedPrediction).length;
    const savedMin = activeRider.id === 'abhilesh' ? 4 : 2;
    const newOrder: DispatchOrder = {
      id: `#NV-${nextNum}`,
      restaurant: prediction.restaurantLabel,
      zone: 'Old Navapur',
      status: 'In Transit',
      rider: activeRider.name,
      initials: activeRider.initials,
      badgeBg: activeRider.badgeBg,
      traffic: TRAFFIC_LABEL[predictionState.traffic] as 'Low' | 'Moderate' | 'Heavy',
      weather: WEATHER_LABEL[predictionState.weather] as 'Clear' | 'Light Rain' | 'Monsoon',
      predicted: `${prediction.minEta}–${prediction.maxEta} min`,
      actual: `ETA ${prediction.minEta + 1} min`,
      saved: `-${savedMin} min via Shortcut`,
      itemsSummary: `${predictionState.items} item${predictionState.items === 1 ? '' : 's'} from ${prediction.restaurantLabel}`,
      itemCount: predictionState.items,
      price: predictionState.items * 145,
      distanceKm: predictionState.distance,
      isLoggedPrediction: true,
    };
    setOrders((prev) => [newOrder, ...prev]);
    setSelectedOrder(newOrder);
  };

  const handleClearLoggedOrders = () => {
    setOrders(INITIAL_ORDERS);
    setSelectedOrder(INITIAL_ORDERS[0]);
  };

  const handleInspectOrder = (order: DispatchOrder) => {
    setSelectedOrder(order);
    const matchingRider = riders.find((r) => r.name === order.rider);
    if (matchingRider) {
      setActiveRiderId(matchingRider.id);
    }
    setActiveRoute('customer');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExportCsv = () => {
    if (activeRoute === 'map') {
      const s = mapSnapshotRef.current;
      setCsvModal({
        open: true,
        title: 'Export Simulation CSV',
        description: 'Current live corridor simulation snapshot formatted for download:',
        filename: 'navadrop_simulation.csv',
        content: `corridor,traffic_mode,progress_pct,rider,shortcut_eta\n${s.corridor},${s.traffic},${s.progress}%,${activeRider.name},${s.etaLabel}`,
      });
      return;
    }

    if (activeRoute === 'analytics') {
      setCsvModal({
        open: true,
        title: 'Export City Analytics CSV',
        description: 'Navapur live city analytics zone breakdown:',
        filename: 'navadrop_city_analytics.csv',
        content:
          'zone,avg_eta_min,traffic_status,mae_min\nOld Navapur,24,Low,2.1\nTech Park,29,Moderate,2.1\nStation Road,34,Heavy,2.1\nUniversity Area,23,Low,2.1',
      });
      return;
    }

    if (activeRoute === 'history') {
      const rows = orders
        .map(
          (o) =>
            `${o.id},${o.zone},${o.rider},${o.traffic},${o.weather},${o.predicted},${o.actual},${o.saved}`
        )
        .join('\n');
      setCsvModal({
        open: true,
        title: 'Export Smart Dispatch CSV',
        description: 'All orders including your locally saved ETA predictions:',
        filename: 'navadrop_order_history.csv',
        content: `order_id,zone,rider,traffic,weather,predicted,actual,time_saved\n${rows}`,
      });
      return;
    }

    if (activeRoute === 'batch') {
      const body = batchRows
        .map((r) => `${r.orderId},${Math.round(r.predictedEtaMin)}`)
        .join('\n');
      setCsvModal({
        open: true,
        title: 'submission.csv Ready',
        description: `All ${batchRows.length} scored rows exported in exact order_id,delivery_time format.`,
        filename: 'submission.csv',
        content: `order_id,delivery_time\n${body}`,
      });
      return;
    }

    if (activeRoute === 'architecture') {
      setCsvModal({
        open: true,
        title: 'Export Model Metrics CSV',
        description: 'NavaDrop AI evaluation metrics snapshot:',
        filename: 'navadrop_model_metrics.csv',
        content:
          'model_name,mae_min,p10_p90_coverage,inference_ms,top_feature\nNavaDrop-GBDT,1.8,92.4%,14,Kitchen Prep Queue (34%)',
      });
      return;
    }

    setCsvModal({
      open: true,
      title: 'Export ETA Prediction CSV',
      description: 'Current live ETA prediction snapshot ready for download:',
      filename: 'navadrop_prediction.csv',
      content: `order_zone,restaurant_type,items,distance_km,traffic,weather,rider,eta_range,confidence\nOld Navapur,${prediction.restaurantLabel},${predictionState.items},${predictionState.distance.toFixed(1)},${predictionState.traffic},${predictionState.weather},${prediction.rider.name},${prediction.minEta}-${prediction.maxEta} min,${prediction.confidence}%`,
    });
  };

  return (
    <div className="min-h-screen w-full px-4 py-6 md:px-8 md:py-8">
      <div className="max-w-7xl mx-auto flex flex-col gap-6">
        <Navbar
          activeRoute={activeRoute}
          onNavigate={setActiveRoute}
          activeRider={activeRider}
          onOpenProfileModal={() => setProfileModalOpen(true)}
          onExportCsv={handleExportCsv}
        />

        <main key={activeRoute} className="animate-tab-in">
          {activeRoute === 'predictor' && (
            <LivePredictorPage
              predictionState={predictionState}
              onUpdateState={handleUpdatePrediction}
              prediction={prediction}
              riders={riders}
              activeRiderId={activeRiderId}
              onSelectRider={setActiveRiderId}
              onAddRider={handleAddRider}
              onLogPrediction={handleLogPrediction}
              onNavigate={setActiveRoute}
            />
          )}

          {activeRoute === 'map' && (
            <LiveMapPage
              activeRider={activeRider}
              onSyncSnapshot={handleSyncMapSnapshot}
            />
          )}

          {activeRoute === 'squad' && (
            <RiderSquadPage
              riders={riders}
              activeRiderId={activeRiderId}
              onSelectRider={setActiveRiderId}
              onAddRider={handleAddRider}
              onRemoveRider={handleRemoveRider}
              onNavigate={setActiveRoute}
            />
          )}

          {activeRoute === 'analytics' && <CityAnalyticsPage />}

          {activeRoute === 'history' && (
            <OrderHistoryPage
              orders={orders}
              riders={riders}
              onInspectOrder={handleInspectOrder}
              onClearLogged={handleClearLoggedOrders}
            />
          )}

          {activeRoute === 'batch' && (
            <BatchCsvPage
              rows={batchRows}
              riders={riders}
              onRowsUpdated={setBatchRows}
              onOpenExportModal={(content, description) =>
                setCsvModal({
                  open: true,
                  title: 'submission.csv Ready',
                  description,
                  filename: 'submission.csv',
                  content,
                })
              }
            />
          )}

          {activeRoute === 'architecture' && (
            <AiArchitecturePage activeRider={activeRider} />
          )}

          {activeRoute === 'customer' && (
            <CustomerTrackerPage
              order={selectedOrder}
              activeRider={activeRider}
              onNavigate={setActiveRoute}
            />
          )}

          {activeRoute === 'rider' && (
            <RiderCompanionPage
              order={selectedOrder}
              activeRider={activeRider}
              onNavigate={setActiveRoute}
            />
          )}
        </main>

        <footer className="rounded-2xl bg-soft-cream/95 border border-light-outline-variant px-6 py-4 shadow-md flex flex-wrap items-center justify-between gap-3 text-xs text-light-on-surface-variant">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-headline font-bold text-deep-charcoal">NavaDrop</span>
            <span aria-hidden="true">·</span>
            <span>IIT Guwahati AI Confluence 2026 Hackathon</span>
          </div>
          <div className="flex flex-wrap items-center gap-4 font-label font-semibold">
            <button
              type="button"
              onClick={() => {
                setActiveRoute('customer');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-deep-charcoal transition-colors cursor-pointer"
            >
              Customer Tracker
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveRoute('rider');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-deep-charcoal transition-colors cursor-pointer"
            >
              Rider Companion
            </button>
          </div>
        </footer>
      </div>

      <ProfileModal
        open={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        riders={riders}
        activeRiderId={activeRiderId}
        onSelectRider={setActiveRiderId}
      />

      <CsvExportModal
        open={csvModal.open}
        onClose={() => setCsvModal((prev) => ({ ...prev, open: false }))}
        title={csvModal.title}
        description={csvModal.description}
        filename={csvModal.filename}
        csvContent={csvModal.content}
      />
    </div>
  );
}
