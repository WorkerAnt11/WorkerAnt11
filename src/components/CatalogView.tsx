import { useMemo, useState } from 'react';
import { BookOpen, ChevronLeft, ChevronRight, ExternalLink, Plus, Search } from 'lucide-react';
import type { CatalogGroup, CatalogItem, PlantStockItem } from '../types/nursery';
import { KANIGARA_CATALOG, KANIGARA_PDF_URL } from '../data/kanigaraCatalog';
import { filterCatalogItems, formatRupiah } from '../utils/nurseryLogic';
import { PlantImage } from './PlantImage';

interface CatalogViewProps {
  plants: PlantStockItem[];
  onInspectFromCatalog: (item: CatalogItem) => void;
}

const GROUP_FILTERS: Array<{ id: 'Semua' | CatalogGroup; label: string; count: number }> = [
  { id: 'Semua', label: 'Semua', count: KANIGARA_CATALOG.length },
  {
    id: 'Pohon',
    label: 'Pohon',
    count: KANIGARA_CATALOG.filter((i) => i.group === 'Pohon').length,
  },
  {
    id: 'Semak',
    label: 'Semak',
    count: KANIGARA_CATALOG.filter((i) => i.group === 'Semak').length,
  },
  {
    id: 'Material',
    label: 'Material',
    count: KANIGARA_CATALOG.filter((i) => i.group === 'Material').length,
  },
];

const PAGE_SIZE = 24;

export function CatalogView({ plants, onInspectFromCatalog }: CatalogViewProps) {
  const [query, setQuery] = useState('');
  const [groupFilter, setGroupFilter] = useState<'Semua' | CatalogGroup>('Semua');
  const [page, setPage] = useState(1);

  const stockBySku = useMemo(() => {
    const map = new Map<string, PlantStockItem>();
    for (const p of plants) {
      map.set(p.sku, p);
    }
    return map;
  }, [plants]);

  const filtered = useMemo(
    () => filterCatalogItems(KANIGARA_CATALOG, query, groupFilter),
    [query, groupFilter],
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const handleGroupChange = (next: 'Semua' | CatalogGroup) => {
    setGroupFilter(next);
    setPage(1);
  };

  const handleQueryChange = (value: string) => {
    setQuery(value);
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#58685E]">
            Kanigara Nurseries · Products Catalogue 2024
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#14211A]">
            Katalog Produk Asli ({KANIGARA_CATALOG.length} Jenis)
          </h1>
          <p className="mt-1 text-sm text-[#58685E]">
            Daftar lengkap Pohon, Semak, dan Material beserta foto katalog asli. Pilih produk mana saja untuk mencatat stok reject.
          </p>
        </div>

        <a
          href={KANIGARA_PDF_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[40px] px-4 py-2 text-xs font-semibold text-[#14211A] bg-white border border-[#D4DCD6] hover:bg-[#F3F5F2] rounded-lg transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <ExternalLink className="w-3.5 h-3.5 text-[#1F6A45]" />
          <span>Buka PDF Katalog Asli</span>
        </a>
      </div>

      {/* Search & Group Filter Bar */}
      <div className="bg-white border border-[#E2E6E1] rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#73847A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <label htmlFor="catalog-search" className="sr-only">
            Cari produk katalog Kanigara Nurseries
          </label>
          <input
            id="catalog-search"
            type="search"
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            placeholder="Cari nama Indonesia, nama Latin, Inggris, atau kode..."
            className="w-full min-h-[40px] pl-10 pr-3.5 py-2 text-sm bg-[#FAFBFA] border border-[#D4DCD6] rounded-lg text-[#14211A] placeholder:text-[#8A988F] focus:outline-none focus:bg-white focus:border-[#1F6A45]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F2F4F1] rounded-lg">
          {GROUP_FILTERS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleGroupChange(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
                groupFilter === tab.id
                  ? 'bg-white text-[#14211A] font-semibold shadow-xs'
                  : 'text-[#58685E] hover:text-[#14211A]'
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>
      </div>

      {/* Result Count & Top Pagination */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#58685E]">
        <p className="tabular-nums">
          Menampilkan{' '}
          <span className="font-semibold text-[#14211A]">
            {filtered.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1}–
            {Math.min(currentPage * PAGE_SIZE, filtered.length)}
          </span>{' '}
          dari <span className="font-semibold text-[#14211A]">{filtered.length}</span> produk katalog
        </p>

        {totalPages > 1 && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="min-h-[34px] px-2.5 py-1 bg-white border border-[#D4DCD6] rounded-md text-[#14211A] font-medium hover:bg-[#F3F5F2] disabled:opacity-45 inline-flex items-center gap-1 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Sebelumnya</span>
            </button>
            <span className="font-mono tabular-nums text-[#3C4D42]">
              Hal {currentPage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="min-h-[34px] px-2.5 py-1 bg-white border border-[#D4DCD6] rounded-md text-[#14211A] font-medium hover:bg-[#F3F5F2] disabled:opacity-45 inline-flex items-center gap-1 cursor-pointer"
            >
              <span>Berikutnya</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {pageItems.length === 0 ? (
        <div className="bg-white border border-[#E2E6E1] rounded-xl p-10 text-center">
          <BookOpen className="w-7 h-7 text-[#64756B] mx-auto" />
          <p className="mt-2 text-sm font-semibold text-[#14211A]">
            Produk tidak ditemukan di katalog
          </p>
          <p className="mt-1 text-xs text-[#58685E]">
            Coba kata kunci lain atau pilih kategori &ldquo;Semua&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setGroupFilter('Semua');
              setPage(1);
            }}
            className="mt-4 px-4 py-2 text-xs font-semibold text-[#1F6A45] bg-[#EAF3EE] hover:bg-[#DCECE3] rounded-lg cursor-pointer"
          >
            Reset Pencarian
          </button>
        </div>
      ) : (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {pageItems.map((item) => {
            const activeReject = stockBySku.get(item.sku);
            return (
              <article
                key={item.id}
                className="bg-white border border-[#E2E6E1] rounded-xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <PlantImage
                    src={item.imageUrl}
                    alt={`${item.name} (${item.latinName})`}
                    className="w-full aspect-square bg-[#ECEFE9]"
                  />
                  <div className="p-4">
                    <p className="text-[11px] font-medium text-[#64756B]">
                      {item.group} · <span className="font-mono">{item.sku}</span> · Hal {item.pdfPage}
                    </p>
                    <h2 className="mt-1 font-display text-sm font-bold text-[#14211A] leading-snug">
                      {item.name}
                    </h2>
                    <p className="mt-0.5 text-xs italic text-[#58685E] truncate">
                      {item.latinName}
                    </p>
                    <p className="mt-2 font-mono text-xs text-[#3C4D42] tabular-nums">
                      Acuan Normal: {formatRupiah(item.defaultNormalPrice)} · {item.defaultUnit}
                    </p>
                    {activeReject && (
                      <p className="mt-1.5 text-xs font-semibold text-[#175436] tabular-nums">
                        Stok Reject Aktif: {activeReject.stockQty} pot ({activeReject.grade})
                      </p>
                    )}
                  </div>
                </div>

                <div className="px-4 py-3 bg-[#FAFBFA] border-t border-[#E2E6E1]">
                  <button
                    type="button"
                    onClick={() => onInspectFromCatalog(item)}
                    className="w-full min-h-[36px] px-3 py-1.5 text-xs font-semibold text-[#1F6A45] bg-[#EAF3EE] hover:bg-[#DCECE3] rounded-lg transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Catat ke Pengecekan Reject</span>
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => {
              setPage((p) => Math.max(1, p - 1));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="min-h-[38px] px-3.5 py-1.5 bg-white border border-[#D4DCD6] rounded-lg text-xs font-semibold text-[#14211A] hover:bg-[#F3F5F2] disabled:opacity-45 inline-flex items-center gap-1 cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Halaman Sebelumnya</span>
          </button>
          <span className="font-mono text-xs tabular-nums text-[#3C4D42]">
            {currentPage} / {totalPages}
          </span>
          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => {
              setPage((p) => Math.min(totalPages, p + 1));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="min-h-[38px] px-3.5 py-1.5 bg-white border border-[#D4DCD6] rounded-lg text-xs font-semibold text-[#14211A] hover:bg-[#F3F5F2] disabled:opacity-45 inline-flex items-center gap-1 cursor-pointer"
          >
            <span>Halaman Berikutnya</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
