import { useEffect, useState } from 'react';
import { CheckCircle2, Receipt, Search, ShoppingBag } from 'lucide-react';
import type {
  DemoUser,
  PaymentMethod,
  PlantStockItem,
  SaleRecord,
} from '../types/nursery';
import {
  calculateDiscountPercent,
  formatRupiah,
  formatShortDate,
  validateSaleInput,
} from '../utils/nurseryLogic';
import { PlantImage } from './PlantImage';

interface SalesViewProps {
  user: DemoUser;
  plants: PlantStockItem[];
  sales: SaleRecord[];
  preselectedPlantId: string | null;
  onClearPreselected: () => void;
  onRecordSale: (payload: {
    plantId: string;
    qty: number;
    buyerName: string;
    buyerChannel: 'Datang Langsung' | 'WhatsApp' | 'Reseller';
    paymentMethod: PaymentMethod;
    notes?: string;
  }) => Promise<SaleRecord>;
}

const CHANNELS = ['Datang Langsung', 'WhatsApp', 'Reseller'] as const;
const PAYMENTS: PaymentMethod[] = ['Tunai', 'QRIS', 'Transfer Bank'];

export function SalesView({
  user,
  plants,
  sales,
  preselectedPlantId,
  onClearPreselected,
  onRecordSale,
}: SalesViewProps) {
  const sellablePlants = plants.filter(
    (p) => p.grade !== 'Karantina' && p.stockQty > 0,
  );

  const [selectedPlantId, setSelectedPlantId] = useState<string>(
    preselectedPlantId || sellablePlants[0]?.id || '',
  );
  const [qty, setQty] = useState<number>(1);
  const [buyerName, setBuyerName] = useState<string>('');
  const [buyerChannel, setBuyerChannel] = useState<(typeof CHANNELS)[number]>('Datang Langsung');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('QRIS');
  const [notes, setNotes] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [latestReceipt, setLatestReceipt] = useState<SaleRecord | null>(null);

  const [historyQuery, setHistoryQuery] = useState<string>('');
  const [paymentFilter, setPaymentFilter] = useState<'Semua' | PaymentMethod>('Semua');

  useEffect(() => {
    if (preselectedPlantId) {
      setSelectedPlantId(preselectedPlantId);
      setQty(1);
      onClearPreselected();
    }
  }, [preselectedPlantId, onClearPreselected]);

  useEffect(() => {
    const stillAvailable = sellablePlants.some((p) => p.id === selectedPlantId);
    if (!stillAvailable && sellablePlants.length > 0) {
      setSelectedPlantId(sellablePlants[0].id);
      setQty(1);
    }
  }, [sellablePlants, selectedPlantId]);

  const activePlant = sellablePlants.find((p) => p.id === selectedPlantId);
  const clampedQty = activePlant
    ? Math.max(1, Math.min(qty, activePlant.stockQty))
    : 1;
  const subtotal = activePlant ? clampedQty * activePlant.rejectPrice : 0;
  const normalTotal = activePlant ? clampedQty * activePlant.normalPrice : 0;
  const buyerSavings = Math.max(0, normalTotal - subtotal);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    const validationError = validateSaleInput(activePlant, clampedQty, buyerName);
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    try {
      const created = await onRecordSale({
        plantId: activePlant!.id,
        qty: clampedQty,
        buyerName: buyerName.trim(),
        buyerChannel,
        paymentMethod,
        notes: notes.trim() || undefined,
      });
      setLatestReceipt(created);
      setBuyerName('');
      setNotes('');
      setQty(1);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan transaksi.');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredSales = sales.filter((sale) => {
    const matchesPayment =
      paymentFilter === 'Semua' || sale.paymentMethod === paymentFilter;
    const q = historyQuery.trim().toLowerCase();
    const matchesQuery =
      q.length === 0 ||
      sale.plantName.toLowerCase().includes(q) ||
      sale.buyerName.toLowerCase().includes(q) ||
      sale.invoiceNumber.toLowerCase().includes(q) ||
      sale.sellerName.toLowerCase().includes(q);
    return matchesPayment && matchesQuery;
  });

  const filteredTotalRevenue = filteredSales.reduce(
    (sum, item) => sum + item.totalAmount,
    0,
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#14211A]">
          Kasir & Riwayat Penjualan Reject
        </h1>
        <p className="mt-1 text-sm text-[#58685E]">
          Setiap penjualan langsung mengurangi stok rak dan tercatat otomatis di laporan omzet Owner.
        </p>
      </div>

      {latestReceipt && (
        <section
          role="status"
          className="bg-[#EEF7F2] border border-[#BFE0CD] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#175436] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-[#14211A]">
                Transaksi Tersimpan ·{' '}
                <span className="font-mono">{latestReceipt.invoiceNumber}</span>
              </p>
              <p className="mt-0.5 text-xs text-[#3C4D42]">
                {latestReceipt.qty} pot {latestReceipt.plantName} ({latestReceipt.grade}) untuk{' '}
                <span className="font-semibold">{latestReceipt.buyerName}</span> ·{' '}
                <span className="font-mono font-semibold text-[#175436] tabular-nums">
                  {formatRupiah(latestReceipt.totalAmount)}
                </span>{' '}
                ({latestReceipt.paymentMethod})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setLatestReceipt(null)}
            className="px-3.5 py-2 text-xs font-semibold text-[#175436] bg-white border border-[#BFE0CD] hover:bg-[#F7FBF9] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            Tutup Nota
          </button>
        </section>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: POS Sales Form */}
        <section className="xl:col-span-5 bg-white border border-[#E2E6E1] rounded-xl p-5 sm:p-6">
          <h2 className="font-display text-base font-bold text-[#14211A]">
            Catat Penjualan Baru
          </h2>
          <p className="mt-0.5 text-xs text-[#58685E]">
            Pencatat transaksi: <span className="font-semibold text-[#14211A]">{user.name}</span>
          </p>

          {sellablePlants.length === 0 ? (
            <div className="mt-6 p-6 rounded-lg bg-[#FAFBFA] border border-[#E2E6E1] text-center">
              <ShoppingBag className="w-6 h-6 text-[#64756B] mx-auto" />
              <p className="mt-2 text-sm font-semibold text-[#14211A]">
                Belum ada stok reject siap jual
              </p>
              <p className="mt-1 text-xs text-[#58685E]">
                Tambahkan tanaman Grade B atau Grade C melalui menu Pengecekan terlebih dahulu.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="sale-plant-select"
                  className="block text-xs font-semibold text-[#3C4D42]"
                >
                  Pilih Tanaman Reject Siap Jual
                </label>
                <select
                  id="sale-plant-select"
                  value={selectedPlantId}
                  onChange={(e) => {
                    setSelectedPlantId(e.target.value);
                    setQty(1);
                  }}
                  className="mt-1.5 w-full min-h-[42px] px-3 py-2 text-sm bg-white border border-[#D4DCD6] rounded-lg text-[#14211A] focus:outline-none focus:border-[#1F6A45]"
                >
                  {sellablePlants.map((plant) => (
                    <option key={plant.id} value={plant.id}>
                      {plant.name} — {plant.grade} (Sisa {plant.stockQty})
                    </option>
                  ))}
                </select>
              </div>

              {activePlant && (
                <div className="p-3.5 rounded-lg bg-[#FAFBFA] border border-[#E2E6E1] flex items-center gap-3.5">
                  <PlantImage
                    src={activePlant.imageUrl}
                    alt={activePlant.name}
                    compact
                    className="w-14 h-14 rounded-lg shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-[#14211A] truncate">
                      {activePlant.name}
                    </p>
                    <p className="text-xs text-[#58685E] truncate">
                      {activePlant.grade} · {activePlant.rackLocation} · {activePlant.defectSummary}
                    </p>
                    <p className="mt-1 font-mono text-xs font-semibold text-[#175436] tabular-nums">
                      {formatRupiah(activePlant.rejectPrice)} / pot{' '}
                      <span className="font-normal text-[#64756B]">
                        (Hemat {calculateDiscountPercent(activePlant.normalPrice, activePlant.rejectPrice)}%)
                      </span>
                    </p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="sale-qty"
                    className="block text-xs font-semibold text-[#3C4D42]"
                  >
                    Jumlah Pot (Maks {activePlant?.stockQty ?? 0})
                  </label>
                  <div className="mt-1.5 flex items-center gap-1.5">
                    <button
                      type="button"
                      aria-label="Kurangi jumlah pot"
                      onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                      className="min-w-[40px] min-h-[40px] border border-[#D4DCD6] rounded-lg bg-white hover:bg-[#F3F5F2] font-mono text-base font-semibold cursor-pointer"
                    >
                      −
                    </button>
                    <input
                      id="sale-qty"
                      type="number"
                      min={1}
                      max={activePlant?.stockQty ?? 1}
                      value={clampedQty}
                      onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
                      className="w-full min-h-[40px] px-3 py-2 text-center text-sm font-mono font-semibold tabular-nums bg-white border border-[#D4DCD6] rounded-lg"
                    />
                    <button
                      type="button"
                      aria-label="Tambah jumlah pot"
                      onClick={() =>
                        setQty((prev) =>
                          Math.min(activePlant?.stockQty ?? 1, prev + 1),
                        )
                      }
                      className="min-w-[40px] min-h-[40px] border border-[#D4DCD6] rounded-lg bg-white hover:bg-[#F3F5F2] font-mono text-base font-semibold cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="sale-channel"
                    className="block text-xs font-semibold text-[#3C4D42]"
                  >
                    Kanal Pembelian
                  </label>
                  <select
                    id="sale-channel"
                    value={buyerChannel}
                    onChange={(e) =>
                      setBuyerChannel(e.target.value as (typeof CHANNELS)[number])
                    }
                    className="mt-1.5 w-full min-h-[40px] px-3 py-2 text-sm bg-white border border-[#D4DCD6] rounded-lg text-[#14211A]"
                  >
                    {CHANNELS.map((ch) => (
                      <option key={ch} value={ch}>
                        {ch}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="sale-buyer-name"
                  className="block text-xs font-semibold text-[#3C4D42]"
                >
                  Nama Pembeli / Pelanggan
                </label>
                <input
                  id="sale-buyer-name"
                  type="text"
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  placeholder="Contoh: Ibu Rina / Kafe Kopi Teduh"
                  className="mt-1.5 w-full min-h-[40px] px-3 py-2 text-sm bg-white border border-[#D4DCD6] rounded-lg text-[#14211A] placeholder:text-[#8A988F] focus:outline-none focus:border-[#1F6A45]"
                />
              </div>

              <div>
                <span className="block text-xs font-semibold text-[#3C4D42] mb-1.5">
                  Metode Pembayaran
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {PAYMENTS.map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPaymentMethod(method)}
                      className={`min-h-[38px] px-2.5 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                        paymentMethod === method
                          ? 'border-[#1F6A45] bg-[#EAF3EE] text-[#175436]'
                          : 'border-[#D4DCD6] bg-white text-[#4B5E52] hover:bg-[#F6F7F5]'
                      }`}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="sale-notes"
                  className="block text-xs font-semibold text-[#3C4D42]"
                >
                  Catatan Transaksi (Opsional)
                </label>
                <input
                  id="sale-notes"
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Contoh: Kirim pakai ojek online sore ini"
                  className="mt-1.5 w-full min-h-[40px] px-3 py-2 text-sm bg-white border border-[#D4DCD6] rounded-lg text-[#14211A] placeholder:text-[#8A988F]"
                />
              </div>

              {/* Price Calculation Summary */}
              <div className="pt-4 border-t border-[#E2E6E1] space-y-1.5 text-sm">
                <div className="flex items-center justify-between text-xs text-[#58685E]">
                  <span>Nilai Harga Normal</span>
                  <span className="font-mono tabular-nums line-through">
                    {formatRupiah(normalTotal)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs text-[#175436]">
                  <span>Pembeli Hemat (Diskon Reject)</span>
                  <span className="font-mono font-semibold tabular-nums">
                    -{formatRupiah(buyerSavings)}
                  </span>
                </div>
                <div className="pt-2 flex items-baseline justify-between">
                  <span className="font-semibold text-[#14211A]">Total Bayar</span>
                  <span className="font-mono text-xl font-bold text-[#175436] tabular-nums">
                    {formatRupiah(subtotal)}
                  </span>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="p-3 rounded-lg bg-[#FDF2F2] border border-[#F5C6C6] text-xs font-medium text-[#B91C1C]"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[44px] px-4 py-2.5 bg-[#1F6A45] hover:bg-[#195638] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-60"
              >
                {submitting ? 'Memproses Transaksi...' : 'Simpan Transaksi Penjualan'}
              </button>
            </form>
          )}
        </section>

        {/* Right: Sales History Ledger */}
        <section className="xl:col-span-7 bg-white border border-[#E2E6E1] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E2E6E1] space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-base font-bold text-[#14211A]">
                Riwayat Penjualan ({filteredSales.length})
              </h2>
              <p className="font-mono text-sm font-semibold text-[#175436] tabular-nums">
                Total: {formatRupiah(filteredTotalRevenue)}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#73847A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <label htmlFor="sales-search" className="sr-only">
                  Cari transaksi penjualan
                </label>
                <input
                  id="sales-search"
                  type="search"
                  value={historyQuery}
                  onChange={(e) => setHistoryQuery(e.target.value)}
                  placeholder="Cari pembeli, tanaman, invoice, atau kasir..."
                  className="w-full min-h-[38px] pl-9 pr-3 py-1.5 text-xs bg-[#FAFBFA] border border-[#D4DCD6] rounded-lg focus:outline-none focus:bg-white focus:border-[#1F6A45]"
                />
              </div>

              <div className="flex items-center gap-1 p-1 bg-[#F2F4F1] rounded-lg self-start">
                {(['Semua', ...PAYMENTS] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPaymentFilter(p)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      paymentFilter === p
                        ? 'bg-white text-[#14211A] font-semibold shadow-xs'
                        : 'text-[#58685E] hover:text-[#14211A]'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {filteredSales.length === 0 ? (
            <div className="p-8 text-center">
              <Receipt className="w-6 h-6 text-[#64756B] mx-auto" />
              <p className="mt-2 text-sm font-medium text-[#14211A]">
                Belum ada riwayat penjualan pada filter ini
              </p>
              <p className="mt-1 text-xs text-[#58685E]">
                Catat transaksi penjualan melalui panel kasir di sebelah kiri.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E2E6E1] text-xs font-semibold text-[#58685E] bg-[#FAFBFA]">
                    <th className="py-2.5 px-5">Invoice & Waktu</th>
                    <th className="py-2.5 px-3">Tanaman</th>
                    <th className="py-2.5 px-3">Pembeli</th>
                    <th className="py-2.5 px-3">Kasir</th>
                    <th className="py-2.5 px-5 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECEFE9] text-xs">
                  {filteredSales.map((sale) => (
                    <tr key={sale.id} className="hover:bg-[#FAFBF9] transition-colors">
                      <td className="py-3.5 px-5 whitespace-nowrap">
                        <p className="font-mono font-semibold text-[#14211A]">
                          {sale.invoiceNumber}
                        </p>
                        <p className="font-mono text-[11px] text-[#73847A] tabular-nums">
                          {formatShortDate(sale.soldAt)}
                        </p>
                      </td>
                      <td className="py-3.5 px-3">
                        <p className="font-semibold text-[#14211A]">{sale.plantName}</p>
                        <p className="text-[#58685E] tabular-nums">
                          {sale.qty} pot · {sale.grade} · {formatRupiah(sale.unitPrice)}
                        </p>
                      </td>
                      <td className="py-3.5 px-3">
                        <p className="font-medium text-[#14211A]">{sale.buyerName}</p>
                        <p className="text-[#64756B]">
                          {sale.buyerChannel} · {sale.paymentMethod}
                        </p>
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <p className="font-medium text-[#14211A]">{sale.sellerName}</p>
                        <p className="text-[#64756B]">
                          {sale.sellerRole === 'owner' ? 'Owner' : 'Karyawan'}
                        </p>
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap font-mono text-sm font-semibold text-[#175436] tabular-nums">
                        {formatRupiah(sale.totalAmount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
