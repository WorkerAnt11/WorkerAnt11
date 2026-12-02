import { useEffect, useMemo, useState } from 'react';
import { Check, ClipboardCheck, RotateCcw, Search } from 'lucide-react';
import type {
  CatalogItem,
  DefectReason,
  DemoUser,
  InspectionRecord,
  PlantStockItem,
  RejectGrade,
  VerificationStatus,
} from '../types/nursery';
import { KANIGARA_CATALOG, findCatalogItemById } from '../data/kanigaraCatalog';
import {
  filterCatalogItems,
  formatRupiah,
  formatShortDate,
  suggestRejectPrice,
  validateInspectionInput,
} from '../utils/nurseryLogic';
import { PlantImage } from './PlantImage';

interface InspectionViewProps {
  user: DemoUser;
  plants: PlantStockItem[];
  inspections: InspectionRecord[];
  preselectedCatalogItem: CatalogItem | null;
  onClearPreselectedCatalog: () => void;
  onCreateInspection: (payload: {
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
  }) => Promise<void>;
  onVerifyInspection: (
    inspectionId: string,
    payload: {
      status: VerificationStatus;
      feedback?: string;
      approvedPrice?: number;
    },
  ) => Promise<void>;
}

const GRADES: RejectGrade[] = ['Grade B', 'Grade C', 'Karantina'];

const DEFECT_REASONS: DefectReason[] = [
  'Daun sobek / lecet ringan',
  'Ujung daun mengering',
  'Bentuk tajuk kurang simetris',
  'Pot retak / media tumpah',
  'Bercak daun minor',
  'Perlu pemulihan akar',
];

const STATUS_FILTERS = [
  'Semua',
  'Menunggu Verifikasi',
  'Terverifikasi',
  'Perlu Tinjau Ulang',
] as const;

const DEFAULT_CATALOG_ITEM = KANIGARA_CATALOG[0];

export function InspectionView({
  user,
  plants,
  inspections,
  preselectedCatalogItem,
  onClearPreselectedCatalog,
  onCreateInspection,
  onVerifyInspection,
}: InspectionViewProps) {
  const isOwner = user.role === 'owner';

  const [mode, setMode] = useState<'catalog' | 'existing' | 'manual'>('catalog');
  const [catalogQuery, setCatalogQuery] = useState<string>('');
  const [selectedCatalogId, setSelectedCatalogId] = useState<string>(
    DEFAULT_CATALOG_ITEM?.id ?? '',
  );
  const [existingPlantId, setExistingPlantId] = useState<string>(plants[0]?.id ?? '');
  const [plantName, setPlantName] = useState<string>('');
  const [category, setCategory] = useState<string>(DEFAULT_CATALOG_ITEM?.group ?? 'Pohon');
  const [potSize, setPotSize] = useState<string>(
    DEFAULT_CATALOG_ITEM?.defaultUnit ?? 'Polybag / Tabulampot',
  );
  const [grade, setGrade] = useState<RejectGrade>('Grade B');
  const [defectReason, setDefectReason] = useState<DefectReason>('Daun sobek / lecet ringan');
  const [qtyAdded, setQtyAdded] = useState<string>('3');
  const [normalPrice, setNormalPrice] = useState<string>(
    String(DEFAULT_CATALOG_ITEM?.defaultNormalPrice ?? 250000),
  );
  const [rejectPrice, setRejectPrice] = useState<string>(
    String(suggestRejectPrice(DEFAULT_CATALOG_ITEM?.defaultNormalPrice ?? 250000, 'Grade B')),
  );
  const [rackLocation, setRackLocation] = useState<string>('Blok Pohon A1');
  const [notes, setNotes] = useState<string>('');
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);

  const [statusFilter, setStatusFilter] = useState<(typeof STATUS_FILTERS)[number]>('Semua');
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [reviewPrice, setReviewPrice] = useState<string>('');
  const [reviewFeedback, setReviewFeedback] = useState<string>('');
  const [verifyingId, setVerifyingId] = useState<string | null>(null);

  const catalogMatches = useMemo(
    () => filterCatalogItems(KANIGARA_CATALOG, catalogQuery, 'Semua'),
    [catalogQuery],
  );

  const selectedCatalogItem = useMemo(
    () => findCatalogItemById(selectedCatalogId) ?? catalogMatches[0] ?? DEFAULT_CATALOG_ITEM,
    [selectedCatalogId, catalogMatches],
  );

  const applyCatalogItem = (item: CatalogItem, currentGrade: RejectGrade = grade) => {
    setSelectedCatalogId(item.id);
    setCategory(item.group);
    setPotSize(item.defaultUnit);
    setNormalPrice(String(item.defaultNormalPrice));
    setRejectPrice(String(suggestRejectPrice(item.defaultNormalPrice, currentGrade)));
    if (item.group === 'Pohon') {
      setRackLocation('Blok Pohon A1');
    } else if (item.group === 'Semak') {
      setRackLocation('Rak Semak B1');
    } else {
      setRackLocation('Gudang Material M1');
    }
  };

  useEffect(() => {
    if (!preselectedCatalogItem) return;
    setMode('catalog');
    setCatalogQuery('');
    applyCatalogItem(preselectedCatalogItem, 'Grade B');
    setGrade('Grade B');
    setFormError(null);
    setFormSuccess(null);
    onClearPreselectedCatalog();
  }, [preselectedCatalogItem, onClearPreselectedCatalog]);

  const handleSelectExisting = (id: string) => {
    setExistingPlantId(id);
    const matched = plants.find((p) => p.id === id);
    if (matched) {
      setNormalPrice(String(matched.normalPrice));
      setRejectPrice(String(matched.rejectPrice));
      setRackLocation(matched.rackLocation);
      setGrade(matched.grade);
      setDefectReason(matched.defectSummary);
    }
  };

  const handleGradeChange = (nextGrade: RejectGrade) => {
    setGrade(nextGrade);
    const parsedNormal = Number(normalPrice);
    if (Number.isFinite(parsedNormal) && parsedNormal >= 5000) {
      setRejectPrice(String(suggestRejectPrice(parsedNormal, nextGrade)));
    }
  };

  const handleApplySuggestion = () => {
    const parsedNormal = Number(normalPrice);
    if (Number.isFinite(parsedNormal) && parsedNormal >= 5000) {
      setRejectPrice(String(suggestRejectPrice(parsedNormal, grade)));
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    const selectedExisting =
      mode === 'existing' ? plants.find((p) => p.id === existingPlantId) : undefined;
    const activeCatalog = mode === 'catalog' ? selectedCatalogItem : undefined;

    const effectiveName = selectedExisting
      ? selectedExisting.name
      : activeCatalog
        ? activeCatalog.name
        : plantName;

    const parsedQty = Number(qtyAdded);
    const parsedNormal = Number(normalPrice);
    const parsedReject = Number(rejectPrice);

    const validationError = validateInspectionInput({
      plantName: effectiveName,
      qtyAdded: parsedQty,
      normalPrice: parsedNormal,
      rejectPrice: parsedReject,
      rackLocation,
    });

    if (validationError) {
      setFormError(validationError);
      return;
    }

    setSubmitting(true);
    try {
      await onCreateInspection({
        existingPlantId: selectedExisting?.id,
        catalogSku: activeCatalog?.sku,
        latinName: activeCatalog?.latinName,
        imageUrl: activeCatalog?.imageUrl,
        plantName: effectiveName.trim(),
        category: activeCatalog ? activeCatalog.group : category,
        potSize,
        grade,
        defectReason,
        qtyAdded: parsedQty,
        normalPrice: parsedNormal,
        rejectPrice: parsedReject,
        rackLocation: rackLocation.trim(),
        notes: notes.trim(),
      });
      setFormSuccess(
        `Berhasil mencatat ${parsedQty} unit ${effectiveName.trim()} (${grade}) ke stok reject.`,
      );
      if (mode === 'manual') {
        setPlantName('');
      }
      setNotes('');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Gagal menyimpan pengecekan.');
    } finally {
      setSubmitting(false);
    }
  };

  const openReviewPanel = (record: InspectionRecord) => {
    setReviewingId(record.id);
    setReviewPrice(String(record.suggestedPrice));
    setReviewFeedback(record.ownerFeedback ?? '');
  };

  const handleVerifyAction = async (
    inspectionId: string,
    status: VerificationStatus,
  ) => {
    setVerifyingId(inspectionId);
    try {
      const parsedPrice = Number(reviewPrice);
      await onVerifyInspection(inspectionId, {
        status,
        feedback: reviewFeedback.trim() || undefined,
        approvedPrice:
          reviewingId === inspectionId && Number.isFinite(parsedPrice) && parsedPrice >= 1000
            ? parsedPrice
            : undefined,
      });
      setReviewingId(null);
      setReviewFeedback('');
    } finally {
      setVerifyingId(null);
    }
  };

  const filteredInspections = inspections.filter((item) =>
    statusFilter === 'Semua' ? true : item.verificationStatus === statusFilter,
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#14211A]">
          Pengecekan & Sortir Tanaman Reject
        </h1>
        <p className="mt-1 text-sm text-[#58685E]">
          Pilih langsung dari 313 produk Katalog Kanigara atau stok reject aktif untuk mencatat hasil sortir lapangan.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Inspection Form */}
        <section className="xl:col-span-5 bg-white border border-[#E2E6E1] rounded-xl p-5 sm:p-6">
          <h2 className="font-display text-base font-bold text-[#14211A]">
            Catat Pengecekan Baru
          </h2>
          <p className="mt-0.5 text-xs text-[#58685E]">
            Dicatat atas nama <span className="font-semibold text-[#14211A]">{user.name}</span> ({isOwner ? 'Owner' : 'Karyawan'}).
          </p>

          <div
            role="group"
            aria-label="Sumber data tanaman"
            className="mt-4 grid grid-cols-3 gap-1 p-1 bg-[#F2F4F1] rounded-lg"
          >
            <button
              type="button"
              onClick={() => {
                setMode('catalog');
                if (selectedCatalogItem) applyCatalogItem(selectedCatalogItem);
              }}
              className={`min-h-[36px] px-2 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                mode === 'catalog'
                  ? 'bg-white text-[#14211A] shadow-xs'
                  : 'text-[#58685E] hover:text-[#14211A]'
              }`}
            >
              Katalog Asli
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('existing');
                if (plants[0]) handleSelectExisting(plants[0].id);
              }}
              className={`min-h-[36px] px-2 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                mode === 'existing'
                  ? 'bg-white text-[#14211A] shadow-xs'
                  : 'text-[#58685E] hover:text-[#14211A]'
              }`}
            >
              Stok Reject
            </button>
            <button
              type="button"
              onClick={() => setMode('manual')}
              className={`min-h-[36px] px-2 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                mode === 'manual'
                  ? 'bg-white text-[#14211A] shadow-xs'
                  : 'text-[#58685E] hover:text-[#14211A]'
              }`}
            >
              Input Manual
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            {mode === 'catalog' ? (
              <div className="space-y-3">
                <div>
                  <label
                    htmlFor="insp-catalog-search"
                    className="block text-xs font-semibold text-[#3C4D42]"
                  >
                    Cari di Katalog Kanigara ({KANIGARA_CATALOG.length} Produk)
                  </label>
                  <div className="relative mt-1.5">
                    <Search className="w-4 h-4 text-[#73847A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="insp-catalog-search"
                      type="search"
                      value={catalogQuery}
                      onChange={(e) => {
                        const nextQ = e.target.value;
                        setCatalogQuery(nextQ);
                        const matches = filterCatalogItems(KANIGARA_CATALOG, nextQ, 'Semua');
                        if (matches[0]) {
                          applyCatalogItem(matches[0]);
                        }
                      }}
                      placeholder="Ketik nama lokal, latin, atau SKU..."
                      className="w-full min-h-[38px] pl-9 pr-3 py-1.5 text-sm bg-[#FAFBFA] border border-[#D4DCD6] rounded-lg text-[#14211A] placeholder:text-[#8A988F] focus:outline-none focus:bg-white focus:border-[#1F6A45]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="insp-catalog-select"
                    className="block text-xs font-semibold text-[#3C4D42]"
                  >
                    Pilih Produk ({catalogMatches.length} hasil)
                  </label>
                  <select
                    id="insp-catalog-select"
                    value={selectedCatalogItem?.id ?? ''}
                    onChange={(e) => {
                      const found = findCatalogItemById(e.target.value);
                      if (found) applyCatalogItem(found);
                    }}
                    className="mt-1.5 w-full min-h-[40px] px-3 py-2 text-sm bg-white border border-[#D4DCD6] rounded-lg text-[#14211A] focus:outline-none focus:border-[#1F6A45]"
                  >
                    {catalogMatches.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name} ({item.group})
                      </option>
                    ))}
                  </select>
                </div>

                {selectedCatalogItem && (
                  <div className="p-3 rounded-lg bg-[#FAFBFA] border border-[#E2E6E1] flex items-center gap-3">
                    <PlantImage
                      src={selectedCatalogItem.imageUrl}
                      alt={selectedCatalogItem.name}
                      compact
                      className="w-16 h-16 rounded-lg shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-[#14211A] truncate">
                        {selectedCatalogItem.name}
                      </p>
                      <p className="text-[11px] italic text-[#58685E] truncate">
                        {selectedCatalogItem.latinName}
                      </p>
                      <p className="mt-1 font-mono text-[11px] text-[#64756B]">
                        {selectedCatalogItem.sku} · {selectedCatalogItem.group} · Hal. {selectedCatalogItem.pdfPage}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            ) : mode === 'existing' ? (
              <div>
                <label
                  htmlFor="insp-existing-plant"
                  className="block text-xs font-semibold text-[#3C4D42]"
                >
                  Pilih Tanaman yang Sudah Terdaftar di Stok Reject
                </label>
                <select
                  id="insp-existing-plant"
                  value={existingPlantId}
                  onChange={(e) => handleSelectExisting(e.target.value)}
                  className="mt-1.5 w-full min-h-[40px] px-3 py-2 text-sm bg-white border border-[#D4DCD6] rounded-lg text-[#14211A] focus:outline-none focus:border-[#1F6A45]"
                >
                  {plants.map((plant) => (
                    <option key={plant.id} value={plant.id}>
                      {plant.name} ({plant.sku} · Stok {plant.stockQty})
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <>
                <div>
                  <label
                    htmlFor="insp-plant-name"
                    className="block text-xs font-semibold text-[#3C4D42]"
                  >
                    Nama Tanaman / Produk
                  </label>
                  <input
                    id="insp-plant-name"
                    type="text"
                    value={plantName}
                    onChange={(e) => setPlantName(e.target.value)}
                    placeholder="Contoh: Tabebuia Bunga Kuning"
                    className="mt-1.5 w-full min-h-[40px] px-3 py-2 text-sm bg-white border border-[#D4DCD6] rounded-lg text-[#14211A] placeholder:text-[#8A988F] focus:outline-none focus:border-[#1F6A45]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="insp-category"
                      className="block text-xs font-semibold text-[#3C4D42]"
                    >
                      Kategori
                    </label>
                    <input
                      id="insp-category"
                      type="text"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="mt-1.5 w-full min-h-[40px] px-3 py-2 text-sm bg-white border border-[#D4DCD6] rounded-lg text-[#14211A] focus:outline-none focus:border-[#1F6A45]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="insp-pot-size"
                      className="block text-xs font-semibold text-[#3C4D42]"
                    >
                      Ukuran / Kemasan
                    </label>
                    <input
                      id="insp-pot-size"
                      type="text"
                      value={potSize}
                      onChange={(e) => setPotSize(e.target.value)}
                      className="mt-1.5 w-full min-h-[40px] px-3 py-2 text-sm bg-white border border-[#D4DCD6] rounded-lg text-[#14211A] focus:outline-none focus:border-[#1F6A45]"
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <span className="block text-xs font-semibold text-[#3C4D42] mb-1.5">
                Klasifikasi Grade Reject
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {GRADES.map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => handleGradeChange(g)}
                    className={`min-h-[38px] px-2.5 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                      grade === g
                        ? 'border-[#1F6A45] bg-[#EAF3EE] text-[#175436]'
                        : 'border-[#D4DCD6] bg-white text-[#4B5E52] hover:bg-[#F6F7F5]'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="insp-defect"
                className="block text-xs font-semibold text-[#3C4D42]"
              >
                Kondisi / Temuan Cacat
              </label>
              <select
                id="insp-defect"
                value={defectReason}
                onChange={(e) => setDefectReason(e.target.value as DefectReason)}
                className="mt-1.5 w-full min-h-[40px] px-3 py-2 text-sm bg-white border border-[#D4DCD6] rounded-lg text-[#14211A] focus:outline-none focus:border-[#1F6A45]"
              >
                {DEFECT_REASONS.map((reason) => (
                  <option key={reason} value={reason}>
                    {reason}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="insp-qty"
                  className="block text-xs font-semibold text-[#3C4D42]"
                >
                  Jumlah (Pot)
                </label>
                <input
                  id="insp-qty"
                  type="number"
                  min={1}
                  max={500}
                  value={qtyAdded}
                  onChange={(e) => setQtyAdded(e.target.value)}
                  className="mt-1.5 w-full min-h-[40px] px-3 py-2 text-sm font-mono tabular-nums bg-white border border-[#D4DCD6] rounded-lg text-[#14211A] focus:outline-none focus:border-[#1F6A45]"
                />
              </div>
              <div>
                <label
                  htmlFor="insp-rack"
                  className="block text-xs font-semibold text-[#3C4D42]"
                >
                  Lokasi Rak
                </label>
                <input
                  id="insp-rack"
                  type="text"
                  value={rackLocation}
                  onChange={(e) => setRackLocation(e.target.value)}
                  placeholder="Rak A4"
                  className="mt-1.5 w-full min-h-[40px] px-3 py-2 text-sm bg-white border border-[#D4DCD6] rounded-lg text-[#14211A] focus:outline-none focus:border-[#1F6A45]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="insp-normal-price"
                  className="block text-xs font-semibold text-[#3C4D42]"
                >
                  Harga Normal (Rp)
                </label>
                <input
                  id="insp-normal-price"
                  type="number"
                  step={1000}
                  min={5000}
                  value={normalPrice}
                  onChange={(e) => setNormalPrice(e.target.value)}
                  className="mt-1.5 w-full min-h-[40px] px-3 py-2 text-sm font-mono tabular-nums bg-white border border-[#D4DCD6] rounded-lg text-[#14211A] focus:outline-none focus:border-[#1F6A45]"
                />
              </div>
              <div>
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="insp-reject-price"
                    className="block text-xs font-semibold text-[#3C4D42]"
                  >
                    Harga Reject (Rp)
                  </label>
                  <button
                    type="button"
                    onClick={handleApplySuggestion}
                    className="text-[11px] font-semibold text-[#1F6A45] hover:underline cursor-pointer whitespace-nowrap"
                  >
                    Hitung Saran
                  </button>
                </div>
                <input
                  id="insp-reject-price"
                  type="number"
                  step={1000}
                  min={1000}
                  value={rejectPrice}
                  onChange={(e) => setRejectPrice(e.target.value)}
                  className="mt-1.5 w-full min-h-[40px] px-3 py-2 text-sm font-mono tabular-nums bg-white border border-[#D4DCD6] rounded-lg text-[#14211A] focus:outline-none focus:border-[#1F6A45]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="insp-notes"
                className="block text-xs font-semibold text-[#3C4D42]"
              >
                Catatan Kondisi Lapangan
              </label>
              <textarea
                id="insp-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Contoh: Daun bawah sudah dipangkas rapi, akar sehat."
                className="mt-1.5 w-full px-3 py-2 text-sm bg-white border border-[#D4DCD6] rounded-lg text-[#14211A] placeholder:text-[#8A988F] focus:outline-none focus:border-[#1F6A45]"
              />
            </div>

            {formError && (
              <div
                role="alert"
                className="p-3 rounded-lg bg-[#FDF2F2] border border-[#F5C6C6] text-xs font-medium text-[#B91C1C]"
              >
                {formError}
              </div>
            )}

            {formSuccess && (
              <div
                role="status"
                className="p-3 rounded-lg bg-[#EEF7F2] border border-[#C3E1D0] text-xs font-medium text-[#175436]"
              >
                {formSuccess}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[44px] px-4 py-2.5 bg-[#1F6A45] hover:bg-[#195638] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-60"
            >
              {submitting ? 'Menyimpan Pengecekan...' : 'Simpan Hasil Pengecekan'}
            </button>
          </form>
        </section>

        {/* Right: Inspection History & Owner Verification */}
        <section className="xl:col-span-7 bg-white border border-[#E2E6E1] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E2E6E1] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-[#14211A]">
                Riwayat Pengecekan ({filteredInspections.length})
              </h2>
              <span className="text-xs text-[#64756B]">
                {isOwner
                  ? 'Klik Tinjau untuk verifikasi atau sesuaikan harga'
                  : 'Status verifikasi diperbarui langsung oleh Owner'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F2F4F1] rounded-lg">
              {STATUS_FILTERS.map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    statusFilter === status
                      ? 'bg-white text-[#14211A] font-semibold shadow-xs'
                      : 'text-[#58685E] hover:text-[#14211A]'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          {filteredInspections.length === 0 ? (
            <div className="p-8 text-center">
              <ClipboardCheck className="w-6 h-6 text-[#64756B] mx-auto" />
              <p className="mt-2 text-sm font-medium text-[#14211A]">
                Tidak ada data pengecekan pada filter ini
              </p>
              <p className="mt-1 text-xs text-[#58685E]">
                Ubah filter status atau catat pengecekan baru melalui formulir di samping.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#ECEFE9]">
              {filteredInspections.map((item) => {
                const statusColor =
                  item.verificationStatus === 'Terverifikasi'
                    ? 'text-[#16A34A]'
                    : item.verificationStatus === 'Perlu Tinjau Ulang'
                      ? 'text-[#DC2626]'
                      : 'text-[#D97706]';

                const isReviewing = reviewingId === item.id;

                return (
                  <article key={item.id} className="p-5 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <h3 className="text-sm font-bold text-[#14211A]">
                            {item.plantName}
                          </h3>
                          <span aria-hidden="true" className="text-[#9BA8A0]">·</span>
                          <span className="font-mono text-xs text-[#64756B]">
                            {item.sku}
                          </span>
                          <span aria-hidden="true" className="text-[#9BA8A0]">·</span>
                          <span className={`text-xs font-semibold ${statusColor}`}>
                            {item.verificationStatus}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[#58685E]">
                          {item.grade} · {item.defectReason} · {item.rackLocation} ·{' '}
                          <span className="font-mono font-semibold text-[#14211A] tabular-nums">
                            +{item.qtyAdded} pot
                          </span>
                        </p>
                      </div>

                      <div className="sm:text-right shrink-0">
                        <p className="font-mono text-sm font-semibold text-[#175436] tabular-nums">
                          {formatRupiah(item.suggestedPrice)}
                        </p>
                        <p className="font-mono text-[11px] text-[#73847A] line-through tabular-nums">
                          {formatRupiah(item.normalPrice)}
                        </p>
                      </div>
                    </div>

                    <p className="text-xs text-[#3C4D42] leading-relaxed">
                      “{item.notes}” — <span className="font-medium">{item.inspectorName}</span>{' '}
                      <span className="text-[#73847A] font-mono tabular-nums">
                        ({formatShortDate(item.inspectedAt)})
                      </span>
                    </p>

                    {item.ownerFeedback && (
                      <div className="px-3.5 py-2.5 rounded-lg bg-[#F6F8F6] border border-[#E2E6E1] text-xs text-[#3C4D42]">
                        <span className="font-semibold text-[#14211A]">
                          Catatan Owner ({item.verifiedBy || 'Owner'}):
                        </span>{' '}
                        {item.ownerFeedback}
                      </div>
                    )}

                    {isOwner && !isReviewing && (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        {item.verificationStatus !== 'Terverifikasi' && (
                          <button
                            type="button"
                            disabled={verifyingId === item.id}
                            onClick={() => handleVerifyAction(item.id, 'Terverifikasi')}
                            className="min-h-[36px] px-3 py-1.5 text-xs font-semibold text-white bg-[#1F6A45] hover:bg-[#195638] rounded-md transition-colors inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Verifikasi</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => openReviewPanel(item)}
                          className="min-h-[36px] px-3 py-1.5 text-xs font-semibold text-[#3C4D42] bg-[#F3F5F2] hover:bg-[#E7ECE6] rounded-md transition-colors cursor-pointer"
                        >
                          Ubah Harga & Beri Catatan
                        </button>
                      </div>
                    )}

                    {isOwner && isReviewing && (
                      <div className="p-4 rounded-lg bg-[#FAFBFA] border border-[#D4DCD6] space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label
                              htmlFor={`verify-price-${item.id}`}
                              className="block text-xs font-semibold text-[#3C4D42]"
                            >
                              Tetapkan Harga Reject (Rp)
                            </label>
                            <input
                              id={`verify-price-${item.id}`}
                              type="number"
                              step={1000}
                              min={1000}
                              max={item.normalPrice}
                              value={reviewPrice}
                              onChange={(e) => setReviewPrice(e.target.value)}
                              className="mt-1 w-full min-h-[38px] px-3 py-1.5 text-sm font-mono tabular-nums bg-white border border-[#D4DCD6] rounded-md"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor={`verify-feedback-${item.id}`}
                              className="block text-xs font-semibold text-[#3C4D42]"
                            >
                              Catatan untuk Karyawan
                            </label>
                            <input
                              id={`verify-feedback-${item.id}`}
                              type="text"
                              value={reviewFeedback}
                              onChange={(e) => setReviewFeedback(e.target.value)}
                              placeholder="Contoh: Harga cocok, pajang di rak depan."
                              className="mt-1 w-full min-h-[38px] px-3 py-1.5 text-sm bg-white border border-[#D4DCD6] rounded-md"
                            />
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            disabled={verifyingId === item.id}
                            onClick={() => handleVerifyAction(item.id, 'Terverifikasi')}
                            className="min-h-[36px] px-3.5 py-1.5 text-xs font-semibold text-white bg-[#1F6A45] hover:bg-[#195638] rounded-md cursor-pointer disabled:opacity-60"
                          >
                            Simpan & Verifikasi
                          </button>
                          <button
                            type="button"
                            disabled={verifyingId === item.id}
                            onClick={() => handleVerifyAction(item.id, 'Perlu Tinjau Ulang')}
                            className="min-h-[36px] px-3.5 py-1.5 text-xs font-semibold text-[#B91C1C] bg-[#FDF2F2] hover:bg-[#FCE4E4] rounded-md inline-flex items-center gap-1 cursor-pointer disabled:opacity-60"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Minta Tinjau Ulang</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setReviewingId(null)}
                            className="min-h-[36px] px-3 py-1.5 text-xs font-medium text-[#58685E] hover:text-[#14211A] cursor-pointer"
                          >
                            Batal
                          </button>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
