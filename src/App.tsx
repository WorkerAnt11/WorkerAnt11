import { useCallback, useEffect, useMemo, useState } from 'react';
import { Menu, RefreshCw } from 'lucide-react';
import type {
  CatalogItem,
  DefectReason,
  DemoUser,
  NurseryState,
  PaymentMethod,
  RejectGrade,
  VerificationStatus,
} from './types/nursery';
import {
  adjustPlantStock,
  createInspection,
  disposePlantStock,
  fetchNurseryState,
  loginAccount,
  postTeamNote,
  recordSale,
  resetDemoData,
  setAuthToken,
  updatePlantPricing,
  verifyInspection,
} from './services/api';
import { calculateMetrics, formatShortDate } from './utils/nurseryLogic';
import { LoginScreen } from './components/LoginScreen';
import { SidebarNav, type NavTab } from './components/SidebarNav';
import { OverviewView } from './components/OverviewView';
import { CatalogView } from './components/CatalogView';
import { InspectionView } from './components/InspectionView';
import { InventoryView } from './components/InventoryView';
import { SalesView } from './components/SalesView';
import { TeamActivityView } from './components/TeamActivityView';

const TAB_LABELS: Record<NavTab, string> = {
  overview: 'Ringkasan',
  catalog: 'Katalog Produk',
  inspections: 'Pengecekan',
  inventory: 'Stok Reject',
  sales: 'Penjualan',
  activity: 'Aktivitas Tim',
};

export default function App() {
  const [user, setUser] = useState<DemoUser | null>(null);
  const [nurseryState, setNurseryState] = useState<NurseryState | null>(null);
  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [preselectedPlantId, setPreselectedPlantId] = useState<string | null>(null);
  const [preselectedCatalogItem, setPreselectedCatalogItem] = useState<CatalogItem | null>(null);

  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [bannerError, setBannerError] = useState<string | null>(null);

  const loadState = useCallback(async (quiet = false) => {
    if (!quiet) setSyncing(true);
    try {
      const latest = await fetchNurseryState();
      setNurseryState(latest);
      setBannerError(null);
    } catch (err) {
      if (!quiet) {
        setBannerError(
          err instanceof Error ? err.message : 'Gagal menyinkronkan data kebun.',
        );
      }
    } finally {
      if (!quiet) setSyncing(false);
    }
  }, []);

  const handleLogin = useCallback(
    async (accountId: string, password: string) => {
      setLoginLoading(true);
      setLoginError(null);
      try {
        const result = await loginAccount(accountId, password);
        setUser(result.user);
        const latest = await fetchNurseryState();
        setNurseryState(latest);
        setActiveTab('overview');
      } catch (err) {
        setLoginError(
          err instanceof Error ? err.message : 'Gagal masuk ke akun.',
        );
      } finally {
        setLoginLoading(false);
      }
    },
    [],
  );

  // Periodic live sync every 5 seconds so Owner & Karyawan tabs stay synchronized
  useEffect(() => {
    if (!user) return;
    const timer = window.setInterval(() => {
      void loadState(true);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [user, loadState]);

  const handleLogout = () => {
    setAuthToken(null);
    setUser(null);
    setNurseryState(null);
    setActiveTab('overview');
    setMobileMenuOpen(false);
    setBannerError(null);
    setLoginError(null);
  };

  const handleSellPlant = (plantId: string) => {
    setPreselectedPlantId(plantId);
    setActiveTab('sales');
  };

  const handleInspectFromCatalog = (item: CatalogItem) => {
    setPreselectedCatalogItem(item);
    setActiveTab('inspections');
  };

  const handleClearPreselectedCatalog = useCallback(() => {
    setPreselectedCatalogItem(null);
  }, []);

  const handleCreateInspection = async (payload: {
    existingPlantId?: string;
    catalogSku?: string;
    latinName?: string;
    imageUrl?: string;
    plantName: string;
    category?: string;
    potSize?: string;
    grade: RejectGrade;
    defectReason: DefectReason;
    qtyAdded: number;
    normalPrice: number;
    rejectPrice: number;
    rackLocation: string;
    notes: string;
  }) => {
    const res = await createInspection(payload);
    setNurseryState(res.state);
  };

  const handleVerifyInspection = async (
    inspectionId: string,
    payload: {
      status: VerificationStatus;
      feedback?: string;
      approvedPrice?: number;
    },
  ) => {
    const res = await verifyInspection(inspectionId, payload);
    setNurseryState(res.state);
  };

  const handleQuickVerify = async (inspectionId: string) => {
    setBusyId(inspectionId);
    try {
      const res = await verifyInspection(inspectionId, {
        status: 'Terverifikasi',
      });
      setNurseryState(res.state);
    } catch (err) {
      setBannerError(
        err instanceof Error ? err.message : 'Gagal memverifikasi pengecekan.',
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleAdjustStock = async (
    plantId: string,
    payload: { delta: number; reason: string; grade?: RejectGrade },
  ) => {
    const res = await adjustPlantStock(plantId, payload);
    setNurseryState(res.state);
  };

  const handleUpdatePricing = async (
    plantId: string,
    payload: { rejectPrice: number; grade?: RejectGrade; ownerPriceNote?: string },
  ) => {
    const res = await updatePlantPricing(plantId, payload);
    setNurseryState(res.state);
  };

  const handleDisposeStock = async (
    plantId: string,
    payload: { qty: number; reason: string },
  ) => {
    const res = await disposePlantStock(plantId, payload);
    setNurseryState(res.state);
  };

  const handleRecordSale = async (payload: {
    plantId: string;
    qty: number;
    buyerName: string;
    buyerChannel: 'Datang Langsung' | 'WhatsApp' | 'Reseller';
    paymentMethod: PaymentMethod;
    notes?: string;
  }) => {
    const res = await recordSale(payload);
    setNurseryState(res.state);
    return res.sale;
  };

  const handlePostNote = async (payload: { title: string; message: string }) => {
    const res = await postTeamNote(payload);
    setNurseryState(res.state);
  };

  const handleResetDemo = async () => {
    const res = await resetDemoData();
    setNurseryState(res.state);
  };

  const metrics = useMemo(() => {
    if (!nurseryState) {
      return {
        totalAvailableStock: 0,
        readyToSellStock: 0,
        quarantineStock: 0,
        totalRescuedRevenue: 0,
        totalUnitsSold: 0,
        potentialInventoryValue: 0,
        pendingVerificationCount: 0,
        recoveryRatePercent: 0,
        lowStockCount: 0,
      };
    }
    return calculateMetrics(
      nurseryState.plants,
      nurseryState.inspections,
      nurseryState.sales,
    );
  }, [nurseryState]);

  if (!user) {
    return (
      <LoginScreen
        onLogin={handleLogin}
        loading={loginLoading}
        error={loginError}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F7F5] text-[#14211A] flex">
      <SidebarNav
        user={user}
        activeTab={activeTab}
        pendingVerificationCount={metrics.pendingVerificationCount}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onSelectTab={setActiveTab}
        onLogout={handleLogout}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar Contract: Breadcrumb on left, 1 primary sync/action on right */}
        <header className="sticky top-0 z-30 bg-white border-b border-[#E2E6E1] px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Buka menu navigasi"
              className="lg:hidden min-w-[40px] min-h-[40px] -ml-2 flex items-center justify-center text-[#3C4D42] hover:text-[#14211A] rounded-lg cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm min-w-0">
              <span className="font-semibold text-[#58685E] whitespace-nowrap">
                {user.role === 'owner' ? 'Ruang Owner' : 'Ruang Karyawan'}
              </span>
              <span aria-hidden="true" className="text-[#9BA8A0]">
                /
              </span>
              <span className="font-semibold text-[#14211A] truncate">
                {TAB_LABELS[activeTab]}
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            {nurseryState && (
              <span className="hidden sm:inline text-xs text-[#64756B] font-mono tabular-nums whitespace-nowrap">
                Sinkron {formatShortDate(nurseryState.lastSyncedAt)}
              </span>
            )}
            <button
              type="button"
              disabled={syncing}
              onClick={() => void loadState(false)}
              className="min-h-[36px] px-3.5 py-1.5 text-xs font-semibold text-[#14211A] bg-[#F3F5F2] hover:bg-[#E7ECE6] rounded-lg transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
              <span>Segarkan</span>
            </button>
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {bannerError && (
            <div
              role="alert"
              className="mb-6 p-3.5 rounded-xl bg-[#FDF2F2] border border-[#F5C6C6] text-xs font-medium text-[#B91C1C] flex items-center justify-between gap-4"
            >
              <span>{bannerError}</span>
              <button
                type="button"
                onClick={() => setBannerError(null)}
                className="font-semibold underline whitespace-nowrap cursor-pointer"
              >
                Tutup
              </button>
            </div>
          )}

          {!nurseryState ? (
            <div className="space-y-4 animate-pulse" aria-label="Memuat data kebun">
              <div className="h-8 w-56 bg-[#E5EAE4] rounded-lg" />
              <div className="h-28 w-full bg-white border border-[#E2E6E1] rounded-xl" />
              <div className="h-64 w-full bg-white border border-[#E2E6E1] rounded-xl" />
            </div>
          ) : (
            <>
              {activeTab === 'overview' && (
                <OverviewView
                  user={user}
                  state={nurseryState}
                  metrics={metrics}
                  onNavigate={setActiveTab}
                  onSellPlant={handleSellPlant}
                  onQuickVerify={handleQuickVerify}
                  busyId={busyId}
                />
              )}

              {activeTab === 'catalog' && (
                <CatalogView
                  plants={nurseryState.plants}
                  onInspectFromCatalog={handleInspectFromCatalog}
                />
              )}

              {activeTab === 'inspections' && (
                <InspectionView
                  user={user}
                  plants={nurseryState.plants}
                  inspections={nurseryState.inspections}
                  preselectedCatalogItem={preselectedCatalogItem}
                  onClearPreselectedCatalog={handleClearPreselectedCatalog}
                  onCreateInspection={handleCreateInspection}
                  onVerifyInspection={handleVerifyInspection}
                />
              )}

              {activeTab === 'inventory' && (
                <InventoryView
                  user={user}
                  plants={nurseryState.plants}
                  onAdjustStock={handleAdjustStock}
                  onUpdatePricing={handleUpdatePricing}
                  onDisposeStock={handleDisposeStock}
                  onSellPlant={handleSellPlant}
                />
              )}

              {activeTab === 'sales' && (
                <SalesView
                  user={user}
                  plants={nurseryState.plants}
                  sales={nurseryState.sales}
                  preselectedPlantId={preselectedPlantId}
                  onClearPreselected={() => setPreselectedPlantId(null)}
                  onRecordSale={handleRecordSale}
                />
              )}

              {activeTab === 'activity' && (
                <TeamActivityView
                  user={user}
                  activities={nurseryState.activities}
                  onPostNote={handlePostNote}
                  onResetDemo={handleResetDemo}
                />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
