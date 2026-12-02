import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateDiscountPercent,
  calculateMetrics,
  filterPlants,
  formatRupiah,
  suggestRejectPrice,
  validateInspectionInput,
  validateSaleInput,
} from './nurseryLogic';
import type { InspectionRecord, PlantStockItem, SaleRecord } from '../types/nursery';

const samplePlants: PlantStockItem[] = [
  {
    id: 'p1',
    sku: 'REJ-001',
    name: 'Monstera Deliciosa',
    category: 'Aroid',
    grade: 'Grade B',
    defectSummary: 'Daun sobek / lecet ringan',
    rackLocation: 'Rak A1',
    potSize: 'Pot 18cm',
    stockQty: 6,
    soldQty: 4,
    disposedQty: 1,
    normalPrice: 120000,
    rejectPrice: 78000,
    lastUpdatedAt: '2026-11-30T08:00:00.000Z',
    lastUpdatedBy: 'Fikri Bagus Fadillah',
  },
  {
    id: 'p2',
    sku: 'REJ-002',
    name: 'Calathea Orbifolia',
    category: 'Foliage',
    grade: 'Karantina',
    defectSummary: 'Perlu pemulihan akar',
    rackLocation: 'Rak K1',
    potSize: 'Pot 15cm',
    stockQty: 3,
    soldQty: 0,
    disposedQty: 1,
    normalPrice: 95000,
    rejectPrice: 25000,
    lastUpdatedAt: '2026-11-30T09:00:00.000Z',
    lastUpdatedBy: 'Fikri Bagus Fadillah',
  },
  {
    id: 'p3',
    sku: 'REJ-003',
    name: 'Philodendron Birkin',
    category: 'Aroid',
    grade: 'Grade C',
    defectSummary: 'Ujung daun mengering',
    rackLocation: 'Rak B2',
    potSize: 'Pot 15cm',
    stockQty: 2,
    soldQty: 6,
    disposedQty: 0,
    normalPrice: 80000,
    rejectPrice: 32000,
    lastUpdatedAt: '2026-11-30T09:30:00.000Z',
    lastUpdatedBy: 'Azka Altaf Farrel',
  },
];

const sampleInspections: InspectionRecord[] = [
  {
    id: 'i1',
    plantId: 'p1',
    plantName: 'Monstera Deliciosa',
    sku: 'REJ-001',
    grade: 'Grade B',
    defectReason: 'Daun sobek / lecet ringan',
    qtyAdded: 6,
    suggestedPrice: 78000,
    normalPrice: 120000,
    rackLocation: 'Rak A1',
    notes: 'Satu helai daun tergores saat pengangkutan.',
    inspectorName: 'Fikri Bagus Fadillah',
    inspectorRole: 'karyawan',
    inspectedAt: '2026-11-30T08:00:00.000Z',
    verificationStatus: 'Menunggu Verifikasi',
  },
];

const sampleSales: SaleRecord[] = [
  {
    id: 's1',
    invoiceNumber: 'INV-2026-001',
    plantId: 'p1',
    plantName: 'Monstera Deliciosa',
    sku: 'REJ-001',
    grade: 'Grade B',
    qty: 2,
    unitPrice: 78000,
    normalUnitPrice: 120000,
    totalAmount: 156000,
    buyerName: 'Ibu Ratna',
    buyerChannel: 'Datang Langsung',
    paymentMethod: 'QRIS',
    sellerName: 'Fikri Bagus Fadillah',
    sellerRole: 'karyawan',
    soldAt: '2026-11-30T10:00:00.000Z',
  },
];

test('suggestRejectPrice computes rounded Indonesian pricing tiers', () => {
  assert.equal(suggestRejectPrice(120000, 'Grade B'), 78000);
  assert.equal(suggestRejectPrice(100000, 'Grade C'), 40000);
  assert.equal(suggestRejectPrice(100000, 'Karantina'), 25000);
  assert.equal(suggestRejectPrice(0, 'Grade B'), 0);
});

test('calculateDiscountPercent returns bounded discount percentages', () => {
  assert.equal(calculateDiscountPercent(100000, 65000), 35);
  assert.equal(calculateDiscountPercent(100000, 120000), 0);
  assert.equal(calculateDiscountPercent(0, 50000), 0);
});

test('formatRupiah formats Indonesian currency cleanly', () => {
  const formatted = formatRupiah(78000);
  assert.match(formatted, /78\.000/);
  assert.match(formatted, /Rp/);
});

test('calculateMetrics aggregates stock, quarantine, revenue, and pending checks accurately', () => {
  const metrics = calculateMetrics(samplePlants, sampleInspections, sampleSales);
  assert.equal(metrics.totalAvailableStock, 11);
  assert.equal(metrics.readyToSellStock, 8);
  assert.equal(metrics.quarantineStock, 3);
  assert.equal(metrics.totalRescuedRevenue, 156000);
  assert.equal(metrics.totalUnitsSold, 2);
  assert.equal(metrics.potentialInventoryValue, 6 * 78000 + 2 * 32000);
  assert.equal(metrics.pendingVerificationCount, 1);
  assert.equal(metrics.lowStockCount, 1);
  assert.equal(metrics.recoveryRatePercent, 83);
});

test('validateInspectionInput rejects invalid values and accepts valid entries', () => {
  assert.ok(
    validateInspectionInput({
      plantName: 'A',
      qtyAdded: 3,
      normalPrice: 50000,
      rejectPrice: 30000,
      rackLocation: 'Rak A1',
    }),
  );
  assert.ok(
    validateInspectionInput({
      plantName: 'Monstera',
      qtyAdded: 0,
      normalPrice: 50000,
      rejectPrice: 30000,
      rackLocation: 'Rak A1',
    }),
  );
  assert.ok(
    validateInspectionInput({
      plantName: 'Monstera',
      qtyAdded: 2,
      normalPrice: 50000,
      rejectPrice: 60000,
      rackLocation: 'Rak A1',
    }),
  );
  assert.equal(
    validateInspectionInput({
      plantName: 'Monstera',
      qtyAdded: 4,
      normalPrice: 100000,
      rejectPrice: 65000,
      rackLocation: 'Rak A2',
    }),
    null,
  );
});

test('validateSaleInput blocks quarantine items and overselling', () => {
  assert.ok(validateSaleInput(samplePlants[1], 1, 'Budi'));
  assert.ok(validateSaleInput(samplePlants[0], 10, 'Budi'));
  assert.ok(validateSaleInput(samplePlants[0], 2, ''));
  assert.equal(validateSaleInput(samplePlants[0], 2, 'Ibu Rina'), null);
});

test('filterPlants filters by grade and search query', () => {
  assert.equal(filterPlants(samplePlants, 'monstera', 'Semua').length, 1);
  assert.equal(filterPlants(samplePlants, '', 'Karantina').length, 1);
  assert.equal(filterPlants(samplePlants, 'rak b2', 'Grade C').length, 1);
  assert.equal(filterPlants(samplePlants, '', 'Habis').length, 0);
});

test('filterCatalogItems searches Kanigara catalog by Indonesian, Latin, English, and group', async () => {
  const { filterCatalogItems } = await import('./nurseryLogic');
  const { KANIGARA_CATALOG } = await import('../data/kanigaraCatalog');
  assert.equal(KANIGARA_CATALOG.length, 313);
  assert.equal(filterCatalogItems(KANIGARA_CATALOG, '', 'Pohon').length, 135);
  assert.equal(filterCatalogItems(KANIGARA_CATALOG, '', 'Semak').length, 148);
  assert.equal(filterCatalogItems(KANIGARA_CATALOG, '', 'Material').length, 30);
  const tabebuia = filterCatalogItems(KANIGARA_CATALOG, 'tabebuia rosea', 'Pohon');
  assert.equal(tabebuia.length, 1);
  assert.equal(tabebuia[0].name, 'Tabebuia Bunga Pink');
  assert.equal(tabebuia[0].imageUrl, '/assets/catalog/p32_c1.jpg');
});
