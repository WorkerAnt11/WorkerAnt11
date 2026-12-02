export type UserRole = 'owner' | 'karyawan';

export interface DemoUser {
  id: string;
  name: string;
  role: UserRole;
  title: string;
  email: string;
}

export type RejectGrade = 'Grade B' | 'Grade C' | 'Karantina';

export type DefectReason =
  | 'Daun sobek / lecet ringan'
  | 'Ujung daun mengering'
  | 'Bentuk tajuk kurang simetris'
  | 'Pot retak / media tumpah'
  | 'Bercak daun minor'
  | 'Perlu pemulihan akar';

export type CatalogGroup = 'Pohon' | 'Semak' | 'Material';

export interface CatalogItem {
  id: string;
  sku: string;
  name: string;
  latinName: string;
  englishName: string;
  group: CatalogGroup;
  defaultUnit: string;
  defaultNormalPrice: number;
  imageUrl: string;
  pdfPage: number;
}

export interface PlantStockItem {
  id: string;
  sku: string;
  name: string;
  latinName?: string;
  category: string;
  grade: RejectGrade;
  defectSummary: DefectReason;
  rackLocation: string;
  potSize: string;
  stockQty: number;
  soldQty: number;
  disposedQty: number;
  normalPrice: number;
  rejectPrice: number;
  imageUrl?: string;
  lastUpdatedAt: string;
  lastUpdatedBy: string;
  ownerPriceNote?: string;
}

export type VerificationStatus = 'Menunggu Verifikasi' | 'Terverifikasi' | 'Perlu Tinjau Ulang';

export interface InspectionRecord {
  id: string;
  plantId: string;
  plantName: string;
  sku: string;
  grade: RejectGrade;
  defectReason: DefectReason;
  qtyAdded: number;
  suggestedPrice: number;
  normalPrice: number;
  rackLocation: string;
  notes: string;
  inspectorName: string;
  inspectorRole: UserRole;
  inspectedAt: string;
  verificationStatus: VerificationStatus;
  verifiedBy?: string;
  verifiedAt?: string;
  ownerFeedback?: string;
}

export type PaymentMethod = 'Tunai' | 'QRIS' | 'Transfer Bank';

export interface SaleRecord {
  id: string;
  invoiceNumber: string;
  plantId: string;
  plantName: string;
  sku: string;
  grade: RejectGrade;
  qty: number;
  unitPrice: number;
  normalUnitPrice: number;
  totalAmount: number;
  buyerName: string;
  buyerChannel: 'Datang Langsung' | 'WhatsApp' | 'Reseller';
  paymentMethod: PaymentMethod;
  sellerName: string;
  sellerRole: UserRole;
  soldAt: string;
  notes?: string;
}

export type ActivityType =
  | 'inspection'
  | 'verification'
  | 'sale'
  | 'stock_adjustment'
  | 'pricing'
  | 'disposal'
  | 'note';

export interface ActivityItem {
  id: string;
  type: ActivityType;
  actorName: string;
  actorRole: UserRole;
  summary: string;
  detail: string;
  createdAt: string;
}

export interface NurseryState {
  plants: PlantStockItem[];
  inspections: InspectionRecord[];
  sales: SaleRecord[];
  activities: ActivityItem[];
  lastSyncedAt: string;
}

export interface DashboardSummary {
  totalAvailableStock: number;
  readyToSellStock: number;
  quarantineStock: number;
  totalRescuedRevenue: number;
  totalUnitsSold: number;
  potentialInventoryValue: number;
  pendingVerificationCount: number;
  recoveryRatePercent: number;
  lowStockCount: number;
}
