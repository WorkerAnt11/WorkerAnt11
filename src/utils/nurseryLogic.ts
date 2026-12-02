import type {
  DashboardSummary,
  InspectionRecord,
  PlantStockItem,
  RejectGrade,
  SaleRecord,
} from '../types/nursery';

export function formatRupiah(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? Math.round(amount) : 0;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(safeAmount);
}

export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return '-';
  }
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function suggestRejectPrice(normalPrice: number, grade: RejectGrade): number {
  if (!Number.isFinite(normalPrice) || normalPrice <= 0) {
    return 0;
  }
  const multiplier =
    grade === 'Grade B' ? 0.65 : grade === 'Grade C' ? 0.4 : 0.25;
  const raw = normalPrice * multiplier;
  return Math.max(5000, Math.round(raw / 1000) * 1000);
}

export function calculateDiscountPercent(normalPrice: number, rejectPrice: number): number {
  if (!Number.isFinite(normalPrice) || normalPrice <= 0) {
    return 0;
  }
  if (!Number.isFinite(rejectPrice) || rejectPrice < 0) {
    return 0;
  }
  const ratio = ((normalPrice - rejectPrice) / normalPrice) * 100;
  return Math.max(0, Math.min(99, Math.round(ratio)));
}

export function calculateMetrics(
  plants: PlantStockItem[],
  inspections: InspectionRecord[],
  sales: SaleRecord[],
): DashboardSummary {
  let totalAvailableStock = 0;
  let readyToSellStock = 0;
  let quarantineStock = 0;
  let potentialInventoryValue = 0;
  let totalSoldUnitsFromPlants = 0;
  let totalDisposedUnits = 0;
  let lowStockCount = 0;

  for (const plant of plants) {
    const qty = Math.max(0, plant.stockQty);
    totalAvailableStock += qty;
    totalSoldUnitsFromPlants += Math.max(0, plant.soldQty);
    totalDisposedUnits += Math.max(0, plant.disposedQty);

    if (plant.grade === 'Karantina') {
      quarantineStock += qty;
    } else {
      readyToSellStock += qty;
      potentialInventoryValue += qty * Math.max(0, plant.rejectPrice);
      if (qty > 0 && qty <= 3) {
        lowStockCount += 1;
      }
    }
  }

  let totalRescuedRevenue = 0;
  let totalUnitsSold = 0;
  for (const sale of sales) {
    totalRescuedRevenue += Math.max(0, sale.totalAmount);
    totalUnitsSold += Math.max(0, sale.qty);
  }

  const pendingVerificationCount = inspections.filter(
    (item) => item.verificationStatus === 'Menunggu Verifikasi',
  ).length;

  const totalHandledUnits = totalAvailableStock + totalSoldUnitsFromPlants + totalDisposedUnits;
  const recoveryDenominator = Math.max(1, totalSoldUnitsFromPlants + totalDisposedUnits);
  const recoveryRatePercent =
    totalHandledUnits === 0
      ? 0
      : Math.round((totalSoldUnitsFromPlants / recoveryDenominator) * 100);

  return {
    totalAvailableStock,
    readyToSellStock,
    quarantineStock,
    totalRescuedRevenue,
    totalUnitsSold,
    potentialInventoryValue,
    pendingVerificationCount,
    recoveryRatePercent,
    lowStockCount,
  };
}

export interface InspectionFormInput {
  plantName: string;
  qtyAdded: number;
  normalPrice: number;
  rejectPrice: number;
  rackLocation: string;
}

export function validateInspectionInput(input: InspectionFormInput): string | null {
  if (!input.plantName.trim() || input.plantName.trim().length < 2) {
    return 'Nama tanaman wajib diisi minimal 2 karakter.';
  }
  if (!Number.isInteger(input.qtyAdded) || input.qtyAdded < 1 || input.qtyAdded > 500) {
    return 'Jumlah tanaman reject harus antara 1 hingga 500 pot.';
  }
  if (!Number.isFinite(input.normalPrice) || input.normalPrice < 5000) {
    return 'Harga normal minimal Rp5.000.';
  }
  if (!Number.isFinite(input.rejectPrice) || input.rejectPrice < 1000) {
    return 'Harga jual reject minimal Rp1.000.';
  }
  if (input.rejectPrice > input.normalPrice) {
    return 'Harga reject tidak boleh melebihi harga normal.';
  }
  if (!input.rackLocation.trim()) {
    return 'Lokasi rak wajib diisi agar mudah ditemukan tim.';
  }
  return null;
}

export function validateSaleInput(
  plant: PlantStockItem | undefined,
  qty: number,
  buyerName: string,
): string | null {
  if (!plant) {
    return 'Pilih tanaman reject terlebih dahulu.';
  }
  if (plant.grade === 'Karantina') {
    return 'Tanaman di rak Karantina belum layak dijual sebelum dipindahkan ke Grade B/C.';
  }
  if (!Number.isInteger(qty) || qty < 1) {
    return 'Jumlah pembelian minimal 1 pot.';
  }
  if (qty > plant.stockQty) {
    return `Stok tidak mencukupi. Tersedia hanya ${plant.stockQty} pot.`;
  }
  if (!buyerName.trim() || buyerName.trim().length < 2) {
    return 'Nama pembeli wajib diisi minimal 2 karakter.';
  }
  return null;
}

export function filterPlants(
  plants: PlantStockItem[],
  query: string,
  gradeFilter: string,
): PlantStockItem[] {
  const normalized = query.trim().toLowerCase();

  return plants.filter((plant) => {
    const matchesQuery =
      normalized.length === 0 ||
      plant.name.toLowerCase().includes(normalized) ||
      (plant.latinName && plant.latinName.toLowerCase().includes(normalized)) ||
      plant.category.toLowerCase().includes(normalized) ||
      plant.sku.toLowerCase().includes(normalized) ||
      plant.rackLocation.toLowerCase().includes(normalized) ||
      plant.defectSummary.toLowerCase().includes(normalized);

    if (!matchesQuery) {
      return false;
    }

    if (gradeFilter === 'Semua') {
      return true;
    }
    if (gradeFilter === 'Habis') {
      return plant.stockQty === 0;
    }
    return plant.grade === gradeFilter;
  });
}

export function filterCatalogItems<
  T extends {
    name: string;
    latinName: string;
    englishName: string;
    sku: string;
    group: string;
  },
>(items: T[], query: string, groupFilter: string): T[] {
  const normalized = query.trim().toLowerCase();

  return items.filter((item) => {
    if (groupFilter !== 'Semua' && item.group !== groupFilter) {
      return false;
    }
    if (normalized.length === 0) {
      return true;
    }
    return (
      item.name.toLowerCase().includes(normalized) ||
      item.latinName.toLowerCase().includes(normalized) ||
      item.englishName.toLowerCase().includes(normalized) ||
      item.sku.toLowerCase().includes(normalized)
    );
  });
}
