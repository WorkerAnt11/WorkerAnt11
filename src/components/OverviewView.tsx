import { ArrowRight, CheckCircle2, ClipboardCheck, Package, ShoppingBag } from 'lucide-react';
import type {
  DashboardSummary,
  DemoUser,
  NurseryState,
} from '../types/nursery';
import {
  calculateDiscountPercent,
  formatRupiah,
  formatShortDate,
} from '../utils/nurseryLogic';
import type { NavTab } from './SidebarNav';
import { PlantImage } from './PlantImage';

interface OverviewViewProps {
  user: DemoUser;
  state: NurseryState;
  metrics: DashboardSummary;
  onNavigate: (tab: NavTab) => void;
  onSellPlant: (plantId: string) => void;
  onQuickVerify: (inspectionId: string) => Promise<void>;
  busyId: string | null;
}

export function OverviewView({
  user,
  state,
  metrics,
  onNavigate,
  onSellPlant,
  onQuickVerify,
  busyId,
}: OverviewViewProps) {
  const isOwner = user.role === 'owner';
  const pendingInspections = state.inspections.filter(
    (item) => item.verificationStatus === 'Menunggu Verifikasi',
  );
  const readyPlants = state.plants
    .filter((p) => p.grade !== 'Karantina' && p.stockQty > 0)
    .slice(0, 5);
  const recentActivities = state.activities.slice(0, 6);

  return (
    <div className="space-y-8">
      {/* Header Intro */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#58685E]">
            {isOwner ? 'Tampilan Owner · Pemantauan & Persetujuan' : 'Tampilan Karyawan · Operasional Harian'}
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#14211A]">
            Halo, {user.name}
          </h1>
          <p className="mt-1 text-sm text-[#58685E]">
            {isOwner
              ? 'Pantau hasil pengecekan karyawan, verifikasi harga reject, dan lihat omzet penyelamatan hari ini.'
              : 'Catat tanaman reject yang masuk, kelola stok rak, dan catat penjualan yang langsung terlihat oleh Owner.'}
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('sales')}
            className="min-h-[40px] px-4 py-2 text-xs font-semibold text-[#14211A] bg-white border border-[#D4DCD6] hover:bg-[#F3F5F2] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            Buka Kasir
          </button>
          <button
            type="button"
            onClick={() => onNavigate('inspections')}
            className="min-h-[40px] px-4 py-2 text-xs font-semibold text-white bg-[#1F6A45] hover:bg-[#195638] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            Catat Pengecekan
          </button>
        </div>
      </div>

      {/* 4-Column Flat KPI Strip */}
      <section
        aria-label="Ringkasan metrik kebun"
        className="bg-white border border-[#E2E6E1] rounded-xl grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E2E6E1]"
      >
        <div className="p-5">
          <p className="text-xs font-medium text-[#58685E]">Stok Reject Siap Jual</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-[#14211A] tabular-nums">
            {metrics.readyToSellStock} <span className="text-sm font-sans font-normal text-[#64756B]">pot</span>
          </p>
          <p className="mt-1.5 text-xs text-[#64756B] tabular-nums">
            {metrics.quarantineStock} pot di Karantina · {metrics.lowStockCount} jenis stok menipis
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-[#58685E]">Omzet Terselamatkan</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-[#175436] tabular-nums">
            {formatRupiah(metrics.totalRescuedRevenue)}
          </p>
          <p className="mt-1.5 text-xs text-[#64756B] tabular-nums">
            {metrics.totalUnitsSold} pot terjual dari {state.sales.length} transaksi
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-[#58685E]">Menunggu Verifikasi Owner</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-[#B45309] tabular-nums">
            {metrics.pendingVerificationCount}{' '}
            <span className="text-sm font-sans font-normal text-[#64756B]">laporan</span>
          </p>
          <button
            type="button"
            onClick={() => onNavigate('inspections')}
            className="mt-1.5 text-xs font-semibold text-[#1F6A45] hover:underline cursor-pointer"
          >
            {isOwner ? 'Tinjau sekarang' : 'Lihat status verifikasi'}
          </button>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-[#58685E]">
            {isOwner ? 'Potensi Nilai Stok Aktif' : 'Rasio Penyelamatan Stok'}
          </p>
          <p className="mt-2 font-mono text-2xl font-semibold text-[#14211A] tabular-nums">
            {isOwner
              ? formatRupiah(metrics.potentialInventoryValue)
              : `${metrics.recoveryRatePercent}%`}
          </p>
          <p className="mt-1.5 text-xs text-[#64756B] tabular-nums">
            {isOwner
              ? `Rasio terselamatkan ${metrics.recoveryRatePercent}% dibanding pemusnahan`
              : `Nilai stok siap jual ${formatRupiah(metrics.potentialInventoryValue)}`}
          </p>
        </div>
      </section>

      {/* Main 2-Column Content */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 space-y-6">
          {/* Pending Verifications Panel */}
          <section className="bg-white border border-[#E2E6E1] rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E2E6E1] flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-base font-bold text-[#14211A]">
                  Antrean Verifikasi Pengecekan
                </h2>
                <p className="text-xs text-[#58685E] mt-0.5">
                  {isOwner
                    ? 'Laporan pengecekan dari karyawan yang menunggu persetujuan harga & grade.'
                    : 'Laporan pengecekan terbaru yang sedang menunggu persetujuan Owner.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('inspections')}
                className="text-xs font-semibold text-[#1F6A45] hover:underline flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Semua</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {pendingInspections.length === 0 ? (
              <div className="p-6 text-center">
                <CheckCircle2 className="w-6 h-6 text-[#16A34A] mx-auto" />
                <p className="mt-2 text-sm font-medium text-[#14211A]">
                  Semua pengecekan sudah diverifikasi
                </p>
                <p className="mt-1 text-xs text-[#58685E]">
                  Belum ada laporan baru yang menunggu persetujuan Owner.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#ECEFE9]">
                {pendingInspections.slice(0, 4).map((item) => (
                  <div
                    key={item.id}
                    className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span className="text-sm font-semibold text-[#14211A]">
                          {item.plantName}
                        </span>
                        <span aria-hidden="true" className="text-[#9BA8A0]">·</span>
                        <span className="font-mono text-xs text-[#58685E] tabular-nums">
                          +{item.qtyAdded} pot
                        </span>
                        <span aria-hidden="true" className="text-[#9BA8A0]">·</span>
                        <span className="text-xs font-medium text-[#B45309]">
                          {item.grade}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#58685E]">
                        {item.defectReason} · {item.rackLocation} · Saran{' '}
                        <span className="font-mono font-medium text-[#14211A] tabular-nums">
                          {formatRupiah(item.suggestedPrice)}
                        </span>
                      </p>
                      <p className="mt-1 text-xs text-[#73847A]">
                        Dicek oleh {item.inspectorName} · {formatShortDate(item.inspectedAt)}
                      </p>
                    </div>

                    {isOwner ? (
                      <button
                        type="button"
                        disabled={busyId === item.id}
                        onClick={() => onQuickVerify(item.id)}
                        className="min-h-[38px] px-3.5 py-2 text-xs font-semibold text-white bg-[#1F6A45] hover:bg-[#195638] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                      >
                        {busyId === item.id ? 'Menyimpan...' : 'Setujui Harga'}
                      </button>
                    ) : (
                      <span className="text-xs font-medium text-[#B45309] whitespace-nowrap shrink-0">
                        Menunggu Owner
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Ready-to-sell Stock Table */}
          <section className="bg-white border border-[#E2E6E1] rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E2E6E1] flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-base font-bold text-[#14211A]">
                  Stok Reject Siap Jual
                </h2>
                <p className="text-xs text-[#58685E] mt-0.5">
                  Daftar tanaman Grade B & Grade C yang siap ditawarkan di kasir.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('inventory')}
                className="text-xs font-semibold text-[#1F6A45] hover:underline flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Kelola Stok</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {readyPlants.length === 0 ? (
              <div className="p-6 text-center">
                <Package className="w-6 h-6 text-[#64756B] mx-auto" />
                <p className="mt-2 text-sm font-medium text-[#14211A]">
                  Belum ada stok siap jual
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('inspections')}
                  className="mt-3 px-4 py-2 text-xs font-semibold text-white bg-[#1F6A45] rounded-lg cursor-pointer"
                >
                  Catat Pengecekan Pertama
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E2E6E1] text-xs font-semibold text-[#58685E] bg-[#FAFBFA]">
                      <th className="py-2.5 px-5">Tanaman</th>
                      <th className="py-2.5 px-3">Grade / Rak</th>
                      <th className="py-2.5 px-3 text-right">Stok</th>
                      <th className="py-2.5 px-3 text-right">Harga Reject</th>
                      <th className="py-2.5 px-5 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ECEFE9] text-sm">
                    {readyPlants.map((plant) => {
                      const discount = calculateDiscountPercent(
                        plant.normalPrice,
                        plant.rejectPrice,
                      );
                      return (
                        <tr key={plant.id} className="hover:bg-[#F9FAF8] transition-colors">
                          <td className="py-3 px-5">
                            <div className="flex items-center gap-3">
                              <PlantImage
                                src={plant.imageUrl}
                                alt={plant.name}
                                compact
                                className="w-10 h-10 rounded-lg shrink-0"
                              />
                              <div className="min-w-0">
                                <p className="font-semibold text-[#14211A] truncate">
                                  {plant.name}
                                </p>
                                <p className="text-xs text-[#64756B] truncate">
                                  {plant.defectSummary}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap">
                            <p className="text-xs font-semibold text-[#14211A]">
                              {plant.grade}
                            </p>
                            <p className="text-xs text-[#64756B]">{plant.rackLocation}</p>
                          </td>
                          <td className="py-3 px-3 text-right font-mono text-sm font-semibold tabular-nums text-[#14211A]">
                            {plant.stockQty}
                          </td>
                          <td className="py-3 px-3 text-right whitespace-nowrap">
                            <p className="font-mono text-sm font-semibold tabular-nums text-[#175436]">
                              {formatRupiah(plant.rejectPrice)}
                            </p>
                            <p className="font-mono text-[11px] tabular-nums text-[#73847A]">
                              Hemat {discount}%
                            </p>
                          </td>
                          <td className="py-3 px-5 text-right">
                            <button
                              type="button"
                              onClick={() => onSellPlant(plant.id)}
                              className="px-3 py-1.5 text-xs font-semibold text-[#1F6A45] bg-[#EAF3EE] hover:bg-[#DCECE3] rounded-md transition-colors whitespace-nowrap cursor-pointer"
                            >
                              Jual
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>

        {/* Right Column: Cross-role Sync Feed */}
        <section className="xl:col-span-5 bg-white border border-[#E2E6E1] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E2E6E1] flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-bold text-[#14211A]">
                Aktivitas Tim Terbaru
              </h2>
              <p className="text-xs text-[#58685E] mt-0.5">
                Log langsung antara Owner dan Karyawan.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('activity')}
              className="text-xs font-semibold text-[#1F6A45] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Buka Catatan
            </button>
          </div>

          <div className="divide-y divide-[#ECEFE9]">
            {recentActivities.map((act) => (
              <div key={act.id} className="px-5 py-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[#14211A]">
                    {act.actorName}{' '}
                    <span className="font-normal text-[#64756B]">
                      · {act.actorRole === 'owner' ? 'Owner' : 'Karyawan'}
                    </span>
                  </span>
                  <span className="font-mono text-[11px] text-[#73847A] tabular-nums">
                    {formatShortDate(act.createdAt)}
                  </span>
                </div>
                <p className="mt-1 text-sm font-medium text-[#14211A]">{act.summary}</p>
                <p className="mt-0.5 text-xs text-[#58685E] leading-relaxed">
                  {act.detail}
                </p>
              </div>
            ))}
          </div>

          <div className="px-5 py-3.5 bg-[#FAFBFA] border-t border-[#E2E6E1] flex items-center justify-between gap-3">
            <span className="text-xs text-[#58685E] flex items-center gap-1.5">
              {isOwner ? (
                <ClipboardCheck className="w-3.5 h-3.5 text-[#1F6A45]" />
              ) : (
                <ShoppingBag className="w-3.5 h-3.5 text-[#1F6A45]" />
              )}
              <span>Tersinkronisasi ke seluruh peran</span>
            </span>
            <button
              type="button"
              onClick={() => onNavigate('activity')}
              className="text-xs font-semibold text-[#1F6A45] hover:underline whitespace-nowrap cursor-pointer"
            >
              Tulis Pesan Tim
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
