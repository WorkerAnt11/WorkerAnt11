import { useState } from 'react';
import { LayoutGrid, List, Package, Search } from 'lucide-react';
import type { DemoUser, PlantStockItem, RejectGrade } from '../types/nursery';
import {
  calculateDiscountPercent,
  filterPlants,
  formatRupiah,
  formatShortDate,
} from '../utils/nurseryLogic';
import { PlantImage } from './PlantImage';

interface InventoryViewProps {
  user: DemoUser;
  plants: PlantStockItem[];
  onAdjustStock: (
    plantId: string,
    payload: { delta: number; reason: string; grade?: RejectGrade },
  ) => Promise<void>;
  onUpdatePricing: (
    plantId: string,
    payload: { rejectPrice: number; grade?: RejectGrade; ownerPriceNote?: string },
  ) => Promise<void>;
  onDisposeStock: (
    plantId: string,
    payload: { qty: number; reason: string },
  ) => Promise<void>;
  onSellPlant: (plantId: string) => void;
}

const GRADE_FILTERS = ['Semua', 'Grade B', 'Grade C', 'Karantina', 'Habis'] as const;
const GRADES: RejectGrade[] = ['Grade B', 'Grade C', 'Karantina'];

export function InventoryView({
  user,
  plants,
  onAdjustStock,
  onUpdatePricing,
  onDisposeStock,
  onSellPlant,
}: InventoryViewProps) {
  const isOwner = user.role === 'owner';

  const [query, setQuery] = useState('');
  const [gradeFilter, setGradeFilter] = useState<(typeof GRADE_FILTERS)[number]>('Semua');
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');

  const [editingAction, setEditingAction] = useState<{
    plantId: string;
    type: 'stock' | 'pricing' | 'dispose';
  } | null>(null);

  const [deltaInput, setDeltaInput] = useState<string>('1');
  const [gradeInput, setGradeInput] = useState<RejectGrade>('Grade B');
  const [reasonInput, setReasonInput] = useState<string>('');
  const [priceInput, setPriceInput] = useState<string>('');
  const [priceNoteInput, setPriceNoteInput] = useState<string>('');
  const [disposeQtyInput, setDisposeQtyInput] = useState<string>('1');
  const [actionError, setActionError] = useState<string | null>(null);
  const [saving, setSaving] = useState<boolean>(false);

  const visiblePlants = filterPlants(plants, query, gradeFilter);

  const openEditor = (plant: PlantStockItem, type: 'stock' | 'pricing' | 'dispose') => {
    setActionError(null);
    setEditingAction({ plantId: plant.id, type });
    setDeltaInput('0');
    setGradeInput(plant.grade);
    setReasonInput('');
    setPriceInput(String(plant.rejectPrice));
    setPriceNoteInput(plant.ownerPriceNote ?? '');
    setDisposeQtyInput('1');
  };

  const handleSaveStock = async (plant: PlantStockItem) => {
    setActionError(null);
    const delta = Number(deltaInput);
    if (!Number.isInteger(delta) || plant.stockQty + delta < 0) {
      setActionError('Perubahan stok tidak valid atau membuat stok negatif.');
      return;
    }
    setSaving(true);
    try {
      await onAdjustStock(plant.id, {
        delta,
        grade: gradeInput,
        reason: reasonInput.trim() || 'Penyesuaian stok opname lapangan',
      });
      setEditingAction(null);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Gagal memperbarui stok.');
    } finally {
      setSaving(false);
    }
  };

  const handleSavePricing = async (plant: PlantStockItem) => {
    setActionError(null);
    const nextPrice = Number(priceInput);
    if (!Number.isFinite(nextPrice) || nextPrice < 1000 || nextPrice > plant.normalPrice) {
      setActionError(`Harga reject harus antara Rp1.000 hingga ${formatRupiah(plant.normalPrice)}.`);
      return;
    }
    setSaving(true);
    try {
      await onUpdatePricing(plant.id, {
        rejectPrice: nextPrice,
        grade: gradeInput,
        ownerPriceNote: priceNoteInput.trim(),
      });
      setEditingAction(null);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Gagal menyimpan harga.');
    } finally {
      setSaving(false);
    }
  };

  const handleDispose = async (plant: PlantStockItem) => {
    setActionError(null);
    const qty = Number(disposeQtyInput);
    if (!Number.isInteger(qty) || qty < 1 || qty > plant.stockQty) {
      setActionError(`Jumlah kompos harus antara 1 sampai ${plant.stockQty} pot.`);
      return;
    }
    setSaving(true);
    try {
      await onDisposeStock(plant.id, {
        qty,
        reason: reasonInput.trim() || 'Busuk akar / tidak layak jual, dialihkan ke kompos',
      });
      setEditingAction(null);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Gagal mencatat pemusnahan.');
    } finally {
      setSaving(false);
    }
  };

  const renderInlineEditor = (plant: PlantStockItem) => {
    if (!editingAction || editingAction.plantId !== plant.id) {
      return null;
    }

    return (
      <div className="mt-3 p-4 rounded-lg bg-[#FAFBFA] border border-[#D4DCD6] space-y-3">
        {editingAction.type === 'stock' && (
          <>
            <p className="text-xs font-bold text-[#14211A]">
              Penyesuaian Stok & Grade — {plant.name}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label
                  htmlFor={`delta-${plant.id}`}
                  className="block text-xs font-semibold text-[#3C4D42]"
                >
                  Tambah / Kurangi (+/- pot)
                </label>
                <input
                  id={`delta-${plant.id}`}
                  type="number"
                  value={deltaInput}
                  onChange={(e) => setDeltaInput(e.target.value)}
                  className="mt-1 w-full min-h-[38px] px-3 py-1.5 text-sm font-mono tabular-nums bg-white border border-[#D4DCD6] rounded-md"
                />
              </div>
              <div>
                <label
                  htmlFor={`grade-${plant.id}`}
                  className="block text-xs font-semibold text-[#3C4D42]"
                >
                  Pindah Grade
                </label>
                <select
                  id={`grade-${plant.id}`}
                  value={gradeInput}
                  onChange={(e) => setGradeInput(e.target.value as RejectGrade)}
                  className="mt-1 w-full min-h-[38px] px-3 py-1.5 text-sm bg-white border border-[#D4DCD6] rounded-md"
                >
                  {GRADES.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor={`reason-${plant.id}`}
                  className="block text-xs font-semibold text-[#3C4D42]"
                >
                  Alasan Perubahan
                </label>
                <input
                  id={`reason-${plant.id}`}
                  type="text"
                  value={reasonInput}
                  onChange={(e) => setReasonInput(e.target.value)}
                  placeholder="Opname / pulih dari karantina"
                  className="mt-1 w-full min-h-[38px] px-3 py-1.5 text-sm bg-white border border-[#D4DCD6] rounded-md"
                />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSaveStock(plant)}
                className="min-h-[36px] px-3.5 py-1.5 text-xs font-semibold text-white bg-[#1F6A45] hover:bg-[#195638] rounded-md cursor-pointer disabled:opacity-60"
              >
                {saving ? 'Menyimpan...' : 'Simpan Stok'}
              </button>
              <button
                type="button"
                onClick={() => setEditingAction(null)}
                className="min-h-[36px] px-3 py-1.5 text-xs font-medium text-[#58685E] hover:text-[#14211A] cursor-pointer"
              >
                Batal
              </button>
            </div>
          </>
        )}

        {editingAction.type === 'pricing' && isOwner && (
          <>
            <p className="text-xs font-bold text-[#14211A]">
              Atur Harga & Arahan Owner — {plant.name}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label
                  htmlFor={`price-${plant.id}`}
                  className="block text-xs font-semibold text-[#3C4D42]"
                >
                  Harga Jual Reject (Rp)
                </label>
                <input
                  id={`price-${plant.id}`}
                  type="number"
                  step={1000}
                  min={1000}
                  max={plant.normalPrice}
                  value={priceInput}
                  onChange={(e) => setPriceInput(e.target.value)}
                  className="mt-1 w-full min-h-[38px] px-3 py-1.5 text-sm font-mono tabular-nums bg-white border border-[#D4DCD6] rounded-md"
                />
              </div>
              <div>
                <label
                  htmlFor={`pgrade-${plant.id}`}
                  className="block text-xs font-semibold text-[#3C4D42]"
                >
                  Grade Aktif
                </label>
                <select
                  id={`pgrade-${plant.id}`}
                  value={gradeInput}
                  onChange={(e) => setGradeInput(e.target.value as RejectGrade)}
                  className="mt-1 w-full min-h-[38px] px-3 py-1.5 text-sm bg-white border border-[#D4DCD6] rounded-md"
                >
                  {GRADES.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor={`pnote-${plant.id}`}
                  className="block text-xs font-semibold text-[#3C4D42]"
                >
                  Catatan untuk Kasir / Karyawan
                </label>
                <input
                  id={`pnote-${plant.id}`}
                  type="text"
                  value={priceNoteInput}
                  onChange={(e) => setPriceNoteInput(e.target.value)}
                  placeholder="Contoh: Boleh diskon tambahan untuk reseller"
                  className="mt-1 w-full min-h-[38px] px-3 py-1.5 text-sm bg-white border border-[#D4DCD6] rounded-md"
                />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSavePricing(plant)}
                className="min-h-[36px] px-3.5 py-1.5 text-xs font-semibold text-white bg-[#1F6A45] hover:bg-[#195638] rounded-md cursor-pointer disabled:opacity-60"
              >
                {saving ? 'Menyimpan...' : 'Simpan Harga'}
              </button>
              <button
                type="button"
                onClick={() => setEditingAction(null)}
                className="min-h-[36px] px-3 py-1.5 text-xs font-medium text-[#58685E] hover:text-[#14211A] cursor-pointer"
              >
                Batal
              </button>
            </div>
          </>
        )}

        {editingAction.type === 'dispose' && isOwner && (
          <>
            <p className="text-xs font-bold text-[#B91C1C]">
              Catat Pemusnahan / Kompos — {plant.name}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor={`dispose-qty-${plant.id}`}
                  className="block text-xs font-semibold text-[#3C4D42]"
                >
                  Jumlah Dimusnahkan (Maks {plant.stockQty} pot)
                </label>
                <input
                  id={`dispose-qty-${plant.id}`}
                  type="number"
                  min={1}
                  max={plant.stockQty}
                  value={disposeQtyInput}
                  onChange={(e) => setDisposeQtyInput(e.target.value)}
                  className="mt-1 w-full min-h-[38px] px-3 py-1.5 text-sm font-mono tabular-nums bg-white border border-[#D4DCD6] rounded-md"
                />
              </div>
              <div>
                <label
                  htmlFor={`dispose-reason-${plant.id}`}
                  className="block text-xs font-semibold text-[#3C4D42]"
                >
                  Alasan Pemusnahan
                </label>
                <input
                  id={`dispose-reason-${plant.id}`}
                  type="text"
                  value={reasonInput}
                  onChange={(e) => setReasonInput(e.target.value)}
                  placeholder="Contoh: Layu permanen, dipindah ke kompos"
                  className="mt-1 w-full min-h-[38px] px-3 py-1.5 text-sm bg-white border border-[#D4DCD6] rounded-md"
                />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={saving}
                onClick={() => handleDispose(plant)}
                className="min-h-[36px] px-3.5 py-1.5 text-xs font-semibold text-white bg-[#DC2626] hover:bg-[#B91C1C] rounded-md cursor-pointer disabled:opacity-60"
              >
                {saving ? 'Memproses...' : 'Konfirmasi Kompos'}
              </button>
              <button
                type="button"
                onClick={() => setEditingAction(null)}
                className="min-h-[36px] px-3 py-1.5 text-xs font-medium text-[#58685E] hover:text-[#14211A] cursor-pointer"
              >
                Batal
              </button>
            </div>
          </>
        )}

        {actionError && (
          <p role="alert" className="text-xs font-medium text-[#B91C1C]">
            {actionError}
          </p>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#14211A]">
            Manajemen Stok Tanaman Reject
          </h1>
          <p className="mt-1 text-sm text-[#58685E]">
            {isOwner
              ? 'Kelola jumlah stok, ubah harga diskon, pindahkan grade, atau catat kompos.'
              : 'Lihat stok rak terkini, arahan harga dari Owner, dan lakukan penyesuaian opname.'}
          </p>
        </div>

        <div
          role="group"
          aria-label="Mode tampilan stok"
          className="inline-flex items-center gap-1 p-1 bg-white border border-[#E2E6E1] rounded-lg self-start"
        >
          <button
            type="button"
            onClick={() => setViewMode('table')}
            aria-label="Tampilan tabel"
            className={`min-h-[34px] px-3 py-1.5 text-xs font-semibold rounded-md inline-flex items-center gap-1.5 cursor-pointer ${
              viewMode === 'table'
                ? 'bg-[#EAF3EE] text-[#175436]'
                : 'text-[#58685E] hover:text-[#14211A]'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            <span>Tabel</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('cards')}
            aria-label="Tampilan katalog foto"
            className={`min-h-[34px] px-3 py-1.5 text-xs font-semibold rounded-md inline-flex items-center gap-1.5 cursor-pointer ${
              viewMode === 'cards'
                ? 'bg-[#EAF3EE] text-[#175436]'
                : 'text-[#58685E] hover:text-[#14211A]'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Katalog</span>
          </button>
        </div>
      </div>

      {/* Search & Segmented Filters */}
      <div className="bg-white border border-[#E2E6E1] rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#73847A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <label htmlFor="inventory-search" className="sr-only">
            Cari tanaman reject
          </label>
          <input
            id="inventory-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama tanaman, nama latin, SKU, rak, atau kondisi..."
            className="w-full min-h-[40px] pl-10 pr-3.5 py-2 text-sm bg-[#FAFBFA] border border-[#D4DCD6] rounded-lg text-[#14211A] placeholder:text-[#8A988F] focus:outline-none focus:bg-white focus:border-[#1F6A45]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F2F4F1] rounded-lg">
          {GRADE_FILTERS.map((grade) => (
            <button
              key={grade}
              type="button"
              onClick={() => setGradeFilter(grade)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                gradeFilter === grade
                  ? 'bg-white text-[#14211A] font-semibold shadow-xs'
                  : 'text-[#58685E] hover:text-[#14211A]'
              }`}
            >
              {grade}
            </button>
          ))}
        </div>
      </div>

      {visiblePlants.length === 0 ? (
        <div className="bg-white border border-[#E2E6E1] rounded-xl p-10 text-center">
          <Package className="w-7 h-7 text-[#64756B] mx-auto" />
          <p className="mt-2 text-sm font-semibold text-[#14211A]">
            Tidak ada tanaman yang cocok dengan pencarian
          </p>
          <p className="mt-1 text-xs text-[#58685E]">
            Coba hapus kata kunci pencarian atau pilih filter &ldquo;Semua&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setGradeFilter('Semua');
            }}
            className="mt-4 px-4 py-2 text-xs font-semibold text-[#1F6A45] bg-[#EAF3EE] hover:bg-[#DCECE3] rounded-lg cursor-pointer"
          >
            Tampilkan Semua Stok
          </button>
        </div>
      ) : viewMode === 'table' ? (
        <section className="bg-white border border-[#E2E6E1] rounded-xl overflow-hidden">
          <div className="divide-y divide-[#ECEFE9]">
            {visiblePlants.map((plant) => {
              const discount = calculateDiscountPercent(plant.normalPrice, plant.rejectPrice);
              const gradeColor =
                plant.grade === 'Grade B'
                  ? 'text-[#175436]'
                  : plant.grade === 'Grade C'
                    ? 'text-[#B45309]'
                    : 'text-[#B91C1C]';

              return (
                <div key={plant.id} className="p-4 sm:p-5 hover:bg-[#FAFBF9] transition-colors">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="flex items-start gap-3.5 min-w-0 flex-1">
                      <PlantImage
                        src={plant.imageUrl}
                        alt={plant.name}
                        compact
                        className="w-14 h-14 rounded-lg shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <h2 className="text-sm font-bold text-[#14211A]">{plant.name}</h2>
                          <span aria-hidden="true" className="text-[#9BA8A0]">·</span>
                          <span className="font-mono text-xs text-[#64756B]">{plant.sku}</span>
                          <span aria-hidden="true" className="text-[#9BA8A0]">·</span>
                          <span className={`text-xs font-semibold ${gradeColor}`}>
                            {plant.grade}
                          </span>
                        </div>
                        {plant.latinName && (
                          <p className="text-[11px] italic text-[#64756B]">{plant.latinName}</p>
                        )}
                        <p className="mt-1 text-xs text-[#58685E]">
                          {plant.defectSummary} · {plant.rackLocation} · {plant.potSize}
                        </p>
                        {plant.ownerPriceNote && (
                          <p className="mt-1 text-xs text-[#175436]">
                            Arahan Owner: {plant.ownerPriceNote}
                          </p>
                        )}
                        <p className="mt-1 text-[11px] text-[#7A8A80]">
                          Terakhir diubah oleh {plant.lastUpdatedBy} ·{' '}
                          <span className="font-mono tabular-nums">
                            {formatShortDate(plant.lastUpdatedAt)}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap sm:flex-nowrap items-center justify-between lg:justify-end gap-5 shrink-0">
                      <div className="text-left lg:text-right">
                        <p className="text-[11px] text-[#64756B]">Stok / Terjual</p>
                        <p className="font-mono text-sm font-semibold tabular-nums text-[#14211A]">
                          {plant.stockQty} pot{' '}
                          <span className="font-normal text-[#73847A]">
                            / {plant.soldQty} laku
                          </span>
                        </p>
                      </div>

                      <div className="text-left lg:text-right">
                        <p className="font-mono text-sm font-semibold tabular-nums text-[#175436]">
                          {formatRupiah(plant.rejectPrice)}
                        </p>
                        <p className="font-mono text-[11px] tabular-nums text-[#73847A]">
                          <span className="line-through">{formatRupiah(plant.normalPrice)}</span> · -{discount}%
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {plant.grade !== 'Karantina' && plant.stockQty > 0 && (
                          <button
                            type="button"
                            onClick={() => onSellPlant(plant.id)}
                            className="min-h-[36px] px-3 py-1.5 text-xs font-semibold text-white bg-[#1F6A45] hover:bg-[#195638] rounded-md transition-colors whitespace-nowrap cursor-pointer"
                          >
                            Jual
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => openEditor(plant, 'stock')}
                          className="min-h-[36px] px-3 py-1.5 text-xs font-semibold text-[#3C4D42] bg-[#F2F4F1] hover:bg-[#E5EAE4] rounded-md transition-colors whitespace-nowrap cursor-pointer"
                        >
                          Opname
                        </button>
                        {isOwner && (
                          <button
                            type="button"
                            onClick={() => openEditor(plant, 'pricing')}
                            className="min-h-[36px] px-3 py-1.5 text-xs font-semibold text-[#1F6A45] bg-[#EAF3EE] hover:bg-[#DCECE3] rounded-md transition-colors whitespace-nowrap cursor-pointer"
                          >
                            Atur Harga
                          </button>
                        )}
                        {isOwner && plant.stockQty > 0 && (
                          <button
                            type="button"
                            onClick={() => openEditor(plant, 'dispose')}
                            className="min-h-[36px] px-3 py-1.5 text-xs font-semibold text-[#B91C1C] bg-[#FDF2F2] hover:bg-[#FCE4E4] rounded-md transition-colors whitespace-nowrap cursor-pointer"
                          >
                            Kompos
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {renderInlineEditor(plant)}
                </div>
              );
            })}
          </div>
        </section>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {visiblePlants.map((plant) => {
            const discount = calculateDiscountPercent(plant.normalPrice, plant.rejectPrice);
            return (
              <article
                key={plant.id}
                className="bg-white border border-[#E2E6E1] rounded-xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <PlantImage
                    src={plant.imageUrl}
                    alt={plant.name}
                    className="w-full aspect-[4/3]"
                  />
                  <div className="p-5">
                    <p className="text-xs font-medium text-[#58685E]">
                      {plant.grade} · {plant.rackLocation} · {plant.sku}
                    </p>
                    <h2 className="mt-1 font-display text-base font-bold text-[#14211A]">
                      {plant.name}
                    </h2>
                    {plant.latinName && (
                      <p className="text-xs italic text-[#64756B]">{plant.latinName}</p>
                    )}
                    <p className="mt-1 text-xs text-[#58685E]">{plant.defectSummary}</p>

                    <div className="mt-4 pt-3 border-t border-[#ECEFE9] flex items-baseline justify-between gap-3">
                      <div>
                        <p className="font-mono text-base font-semibold text-[#175436] tabular-nums">
                          {formatRupiah(plant.rejectPrice)}
                        </p>
                        <p className="font-mono text-[11px] text-[#73847A] tabular-nums">
                          <span className="line-through">{formatRupiah(plant.normalPrice)}</span> · Hemat {discount}%
                        </p>
                      </div>
                      <p className="font-mono text-sm font-semibold text-[#14211A] tabular-nums">
                        {plant.stockQty} pot
                      </p>
                    </div>

                    {plant.ownerPriceNote && (
                      <p className="mt-2.5 text-xs text-[#175436]">
                        Arahan Owner: {plant.ownerPriceNote}
                      </p>
                    )}

                    {renderInlineEditor(plant)}
                  </div>
                </div>

                <div className="px-5 py-3.5 bg-[#FAFBFA] border-t border-[#E2E6E1] flex flex-wrap items-center gap-2">
                  {plant.grade !== 'Karantina' && plant.stockQty > 0 && (
                    <button
                      type="button"
                      onClick={() => onSellPlant(plant.id)}
                      className="min-h-[36px] px-3 py-1.5 text-xs font-semibold text-white bg-[#1F6A45] hover:bg-[#195638] rounded-md cursor-pointer"
                    >
                      Jual
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => openEditor(plant, 'stock')}
                    className="min-h-[36px] px-3 py-1.5 text-xs font-semibold text-[#3C4D42] bg-white border border-[#D4DCD6] hover:bg-[#F3F5F2] rounded-md cursor-pointer"
                  >
                    Opname
                  </button>
                  {isOwner && (
                    <button
                      type="button"
                      onClick={() => openEditor(plant, 'pricing')}
                      className="min-h-[36px] px-3 py-1.5 text-xs font-semibold text-[#1F6A45] bg-[#EAF3EE] hover:bg-[#DCECE3] rounded-md cursor-pointer"
                    >
                      Harga
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
