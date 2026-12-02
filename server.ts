import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import { createServer as createViteServer } from 'vite';
import type {
  ActivityItem,
  DefectReason,
  DemoUser,
  InspectionRecord,
  NurseryState,
  PaymentMethod,
  PlantStockItem,
  RejectGrade,
  SaleRecord,
  UserRole,
  VerificationStatus,
} from './src/types/nursery.ts';

const PORT = Number(process.env.PORT) || 3000;
const SESSION_SECRET =
  process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

const DATA_DIR = path.resolve(process.cwd(), '.data');
const DATA_FILE = path.resolve(DATA_DIR, 'florasort-demo.json');

const DEMO_ACCOUNTS: Record<string, DemoUser> = {
  'owner-azka': {
    id: 'owner-azka',
    name: 'Azka Altaf Farrel',
    role: 'owner',
    title: 'Owner Kebun',
    email: 'azka@kanigara.demo',
  },
  'staff-fikri': {
    id: 'staff-fikri',
    name: 'Fikri Bagus Fadillah',
    role: 'karyawan',
    title: 'Staf QC & Gudang',
    email: 'fikri@kanigara.demo',
  },
  'staff-dimas': {
    id: 'staff-dimas',
    name: 'Dimas Pratama',
    role: 'karyawan',
    title: 'Kasir & Penjualan',
    email: 'dimas@kanigara.demo',
  },
};

const ACCOUNT_CREDENTIAL_HASHES: Record<
  string,
  { envKey: 'OWNER_PASSWORD' | 'STAFF_PASSWORD'; salt: string; hash: string }
> = {
  'owner-azka': {
    envKey: 'OWNER_PASSWORD',
    salt: 'ad620023ce285dc4def69d6db6f9bd34',
    hash: '64d7a150ad8d18f838800b22e015645b42d99caa6fec51ba3b38c15140631cbb9980d4f97da6b16ef7f8a0472b1ddc38f095617215d5a058b7912abf869c397d',
  },
  'staff-fikri': {
    envKey: 'STAFF_PASSWORD',
    salt: '8a0830141bbfe310549a4ccdc1876c23',
    hash: '992e943e0b028389b3271a77765ea16c05e12932b0d60860c906cd41b3d9cb0a5c9de84b3ea151241258654f541a78f5d87381b9a3b76ffd4011c3e402985379',
  },
  'staff-dimas': {
    envKey: 'STAFF_PASSWORD',
    salt: '71362066e6bfa048f2237e4b95e20db4',
    hash: 'ee6c1afccd80fa6d295daa8d7599a1119d3ed5b55fa7255ee66adf6563717f4aece4d0ee02ce10586b5f7c2f68e5729107ed3664627bf4992b837b763b9dd5ec',
  },
};

const LOGIN_RATE_WINDOW_MS = 5 * 60 * 1000;
const LOGIN_MAX_FAILURES = 20;
const failedLoginMap = new Map<string, { count: number; resetAt: number }>();

function verifyAccountPassword(accountId: string, providedPassword: string): boolean {
  const cred = ACCOUNT_CREDENTIAL_HASHES[accountId];
  if (!cred || typeof providedPassword !== 'string' || providedPassword.length === 0) {
    return false;
  }

  const envOverride = process.env[cred.envKey];
  if (typeof envOverride === 'string' && envOverride.trim().length > 0) {
    const providedDigest = crypto.createHash('sha256').update(providedPassword).digest();
    const expectedDigest = crypto.createHash('sha256').update(envOverride.trim()).digest();
    return crypto.timingSafeEqual(providedDigest, expectedDigest);
  }

  const derived = crypto.scryptSync(providedPassword, cred.salt, 64);
  const expected = Buffer.from(cred.hash, 'hex');
  if (derived.length !== expected.length) {
    return false;
  }
  return crypto.timingSafeEqual(derived, expected);
}

const VALID_GRADES: RejectGrade[] = ['Grade B', 'Grade C', 'Karantina'];
const VALID_DEFECTS: DefectReason[] = [
  'Daun sobek / lecet ringan',
  'Ujung daun mengering',
  'Bentuk tajuk kurang simetris',
  'Pot retak / media tumpah',
  'Bercak daun minor',
  'Perlu pemulihan akar',
];
const VALID_PAYMENTS: PaymentMethod[] = ['Tunai', 'QRIS', 'Transfer Bank'];
const VALID_CHANNELS = ['Datang Langsung', 'WhatsApp', 'Reseller'] as const;

interface AuthenticatedRequest extends Request {
  user?: DemoUser;
}

function createSeedState(): NurseryState {
  const now = Date.now();
  const hoursAgo = (h: number) => new Date(now - h * 3600 * 1000).toISOString();

  const plants: PlantStockItem[] = [
    {
      id: 'kng-p32-c1',
      sku: 'KNG-PHN-126',
      name: 'Tabebuia Bunga Pink',
      latinName: 'Tabebuia rosea',
      category: 'Pohon',
      grade: 'Grade B',
      defectSummary: 'Bentuk tajuk kurang simetris',
      rackLocation: 'Blok Pohon A1',
      potSize: 'Planter Bag 50L',
      stockQty: 6,
      soldQty: 4,
      disposedQty: 0,
      normalPrice: 450000,
      rejectPrice: 290000,
      imageUrl: '/assets/catalog/p32_c1.jpg',
      lastUpdatedAt: hoursAgo(2),
      lastUpdatedBy: 'Fikri Bagus Fadillah',
      ownerPriceNote: 'Cocok untuk proyek taman perumahan, tawarkan diskon beli 3 pohon.',
    },
    {
      id: 'kng-p17-c1',
      sku: 'KNG-PHN-051',
      name: 'Biola Cantik',
      latinName: 'Ficus lyrata',
      category: 'Pohon',
      grade: 'Grade B',
      defectSummary: 'Daun sobek / lecet ringan',
      rackLocation: 'Blok Pohon A2',
      potSize: 'Pot 35cm',
      stockQty: 7,
      soldQty: 5,
      disposedQty: 1,
      normalPrice: 320000,
      rejectPrice: 205000,
      imageUrl: '/assets/catalog/p17_c1.jpg',
      lastUpdatedAt: hoursAgo(2.5),
      lastUpdatedBy: 'Fikri Bagus Fadillah',
    },
    {
      id: 'kng-p30-c5',
      sku: 'KNG-PHN-120',
      name: 'Pucuk Merah',
      latinName: 'Syzygium oleina',
      category: 'Pohon',
      grade: 'Grade C',
      defectSummary: 'Ujung daun mengering',
      rackLocation: 'Blok Pohon B1',
      potSize: 'Planter Bag 35L',
      stockQty: 12,
      soldQty: 9,
      disposedQty: 1,
      normalPrice: 225000,
      rejectPrice: 95000,
      imageUrl: '/assets/catalog/p30_c5.jpg',
      lastUpdatedAt: hoursAgo(3),
      lastUpdatedBy: 'Azka Altaf Farrel',
      ownerPriceNote: 'Sudah dipangkas pucuknya, dorong cepat untuk pembeli lanskap.',
    },
    {
      id: 'kng-p38-c3',
      sku: 'KNG-SMK-018',
      name: 'Sri Rejeki Pride Of Sumatra',
      latinName: 'Aglaonema pride of sumatra',
      category: 'Semak',
      grade: 'Grade B',
      defectSummary: 'Bercak daun minor',
      rackLocation: 'Rak Semak S1',
      potSize: 'Pot 18cm',
      stockQty: 5,
      soldQty: 6,
      disposedQty: 0,
      normalPrice: 165000,
      rejectPrice: 105000,
      imageUrl: '/assets/catalog/p38_c3.jpg',
      lastUpdatedAt: hoursAgo(4),
      lastUpdatedBy: 'Fikri Bagus Fadillah',
    },
    {
      id: 'kng-p54-c2',
      sku: 'KNG-SMK-097',
      name: 'Monstera',
      latinName: 'Monstera deliciosa',
      category: 'Semak',
      grade: 'Grade B',
      defectSummary: 'Daun sobek / lecet ringan',
      rackLocation: 'Rak Semak S2',
      potSize: 'Pot 22cm',
      stockQty: 8,
      soldQty: 7,
      disposedQty: 0,
      normalPrice: 135000,
      rejectPrice: 85000,
      imageUrl: '/assets/catalog/p54_c2.jpg',
      lastUpdatedAt: hoursAgo(1.5),
      lastUpdatedBy: 'Fikri Bagus Fadillah',
      ownerPriceNote: 'Tawarkan bundling 2 pot Rp160.000 untuk pembeli walk-in.',
    },
    {
      id: 'kng-p42-c1',
      sku: 'KNG-SMK-036',
      name: 'Calathea Bulu Ayam',
      latinName: 'Calathea insignis',
      category: 'Semak',
      grade: 'Grade C',
      defectSummary: 'Ujung daun mengering',
      rackLocation: 'Rak Semak S3',
      potSize: 'Pot 18cm',
      stockQty: 4,
      soldQty: 8,
      disposedQty: 2,
      normalPrice: 75000,
      rejectPrice: 32000,
      imageUrl: '/assets/catalog/p42_c1.jpg',
      lastUpdatedAt: hoursAgo(5),
      lastUpdatedBy: 'Fikri Bagus Fadillah',
    },
    {
      id: 'kng-p33-c1',
      sku: 'KNG-PHN-131',
      name: 'Ketapang Kencana Variegata',
      latinName: "Terminalia mantaly 'variegata'",
      category: 'Pohon',
      grade: 'Karantina',
      defectSummary: 'Perlu pemulihan akar',
      rackLocation: 'Zona Karantina K1',
      potSize: 'Planter Bag 50L',
      stockQty: 3,
      soldQty: 1,
      disposedQty: 1,
      normalPrice: 490000,
      rejectPrice: 165000,
      imageUrl: '/assets/catalog/p33_c1.jpg',
      lastUpdatedAt: hoursAgo(1.5),
      lastUpdatedBy: 'Fikri Bagus Fadillah',
      ownerPriceNote: 'Pantau perakaran 5 hari di paranet sebelum pindah ke Grade C.',
    },
    {
      id: 'kng-p68-c4',
      sku: 'KNG-MTR-014',
      name: 'Pot Terakota',
      latinName: 'Terracotta Pot',
      category: 'Material',
      grade: 'Grade C',
      defectSummary: 'Pot retak / media tumpah',
      rackLocation: 'Gudang Material M2',
      potSize: 'Unit 35cm',
      stockQty: 6,
      soldQty: 5,
      disposedQty: 1,
      normalPrice: 145000,
      rejectPrice: 60000,
      imageUrl: '/assets/catalog/p68_c4.jpg',
      lastUpdatedAt: hoursAgo(6),
      lastUpdatedBy: 'Dimas Pratama',
      ownerPriceNote: 'Retak rambut bagian bibir pot, fungsi tanam masih sangat aman.',
    },
  ];

  const inspections: InspectionRecord[] = [
    {
      id: 'ins-101',
      plantId: 'kng-p32-c1',
      plantName: 'Tabebuia Bunga Pink',
      sku: 'KNG-PHN-126',
      grade: 'Grade B',
      defectReason: 'Bentuk tajuk kurang simetris',
      qtyAdded: 3,
      suggestedPrice: 290000,
      normalPrice: 450000,
      rackLocation: 'Blok Pohon A1',
      notes: 'Cabang sisi kanan sedikit lebih pendek, batang kokoh dan siap tanam proyek.',
      inspectorName: 'Fikri Bagus Fadillah',
      inspectorRole: 'karyawan',
      inspectedAt: hoursAgo(2),
      verificationStatus: 'Menunggu Verifikasi',
    },
    {
      id: 'ins-102',
      plantId: 'kng-p33-c1',
      plantName: 'Ketapang Kencana Variegata',
      sku: 'KNG-PHN-131',
      grade: 'Karantina',
      defectReason: 'Perlu pemulihan akar',
      qtyAdded: 3,
      suggestedPrice: 165000,
      normalPrice: 490000,
      rackLocation: 'Zona Karantina K1',
      notes: 'Bola akar sempat goyang saat bongkar truk, sudah diganti media sekam bakar baru.',
      inspectorName: 'Fikri Bagus Fadillah',
      inspectorRole: 'karyawan',
      inspectedAt: hoursAgo(1.5),
      verificationStatus: 'Menunggu Verifikasi',
    },
    {
      id: 'ins-103',
      plantId: 'kng-p30-c5',
      plantName: 'Pucuk Merah',
      sku: 'KNG-PHN-120',
      grade: 'Grade C',
      defectReason: 'Ujung daun mengering',
      qtyAdded: 6,
      suggestedPrice: 95000,
      normalPrice: 225000,
      rackLocation: 'Blok Pohon B1',
      notes: 'Pucuk kering sudah dipangkas rapi, tunas merah baru mulai bermunculan.',
      inspectorName: 'Fikri Bagus Fadillah',
      inspectorRole: 'karyawan',
      inspectedAt: hoursAgo(8),
      verificationStatus: 'Terverifikasi',
      verifiedBy: 'Azka Altaf Farrel',
      verifiedAt: hoursAgo(7),
      ownerFeedback: 'Oke, harga Rp95.000 sudah pas untuk dorong pembelian borongan.',
    },
  ];

  const sales: SaleRecord[] = [
    {
      id: 'sal-201',
      invoiceNumber: 'FLS-2026-014',
      plantId: 'kng-p54-c2',
      plantName: 'Monstera',
      sku: 'KNG-SMK-097',
      grade: 'Grade B',
      qty: 2,
      unitPrice: 85000,
      normalUnitPrice: 135000,
      totalAmount: 170000,
      buyerName: 'Ibu Nanda Kusuma',
      buyerChannel: 'Datang Langsung',
      paymentMethod: 'QRIS',
      sellerName: 'Dimas Pratama',
      sellerRole: 'karyawan',
      soldAt: hoursAgo(1),
      notes: 'Ambil langsung di kebun Bekasi, puas dengan harga Grade B.',
    },
    {
      id: 'sal-202',
      invoiceNumber: 'FLS-2026-013',
      plantId: 'kng-p30-c5',
      plantName: 'Pucuk Merah',
      sku: 'KNG-PHN-120',
      grade: 'Grade C',
      qty: 4,
      unitPrice: 95000,
      normalUnitPrice: 225000,
      totalAmount: 380000,
      buyerName: 'CV Taman Asri Lanskap',
      buyerChannel: 'WhatsApp',
      paymentMethod: 'Transfer Bank',
      sellerName: 'Dimas Pratama',
      sellerRole: 'karyawan',
      soldAt: hoursAgo(4),
      notes: 'Untuk pagar hijau area taman perumahan.',
    },
    {
      id: 'sal-203',
      invoiceNumber: 'FLS-2026-012',
      plantId: 'kng-p68-c4',
      plantName: 'Pot Terakota',
      sku: 'KNG-MTR-014',
      grade: 'Grade C',
      qty: 3,
      unitPrice: 60000,
      normalUnitPrice: 145000,
      totalAmount: 180000,
      buyerName: 'Kafe Teras Hijau',
      buyerChannel: 'Reseller',
      paymentMethod: 'Tunai',
      sellerName: 'Azka Altaf Farrel',
      sellerRole: 'owner',
      soldAt: hoursAgo(9),
    },
  ];

  const activities: ActivityItem[] = [
    {
      id: 'act-301',
      type: 'sale',
      actorName: 'Dimas Pratama',
      actorRole: 'karyawan',
      summary: 'Penjualan 2 pot Monstera (Rp170.000)',
      detail: 'Pembeli: Ibu Nanda Kusuma · QRIS · Invoice FLS-2026-014',
      createdAt: hoursAgo(1),
    },
    {
      id: 'act-302',
      type: 'inspection',
      actorName: 'Fikri Bagus Fadillah',
      actorRole: 'karyawan',
      summary: 'Pengecekan baru: 3 pot Ketapang Kencana Variegata masuk Karantina',
      detail: 'Kondisi: Perlu pemulihan akar · Zona Karantina K1 · Menunggu verifikasi Owner.',
      createdAt: hoursAgo(1.5),
    },
    {
      id: 'act-303',
      type: 'inspection',
      actorName: 'Fikri Bagus Fadillah',
      actorRole: 'karyawan',
      summary: 'Pengecekan baru: 3 pot Tabebuia Bunga Pink (Grade B)',
      detail: 'Kondisi: Bentuk tajuk kurang simetris · Harga saran Rp290.000.',
      createdAt: hoursAgo(2),
    },
    {
      id: 'act-304',
      type: 'note',
      actorName: 'Azka Altaf Farrel',
      actorRole: 'owner',
      summary: 'Arahan Owner untuk shift sore',
      detail: 'Prioritaskan tawarkan Pucuk Merah Blok B1 dan Pot Terakota Grade C ke pelanggan lanskap.',
      createdAt: hoursAgo(3),
    },
    {
      id: 'act-305',
      type: 'verification',
      actorName: 'Azka Altaf Farrel',
      actorRole: 'owner',
      summary: 'Verifikasi disetujui: Pucuk Merah (Grade C)',
      detail: 'Harga jual ditetapkan Rp95.000/pot untuk perputaran cepat.',
      createdAt: hoursAgo(7),
    },
  ];

  return {
    plants,
    inspections,
    sales,
    activities,
    lastSyncedAt: new Date().toISOString(),
  };
}

function loadState(): NurseryState {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf8');
      const parsed = JSON.parse(raw) as NurseryState;
      const usesKanigaraCatalog =
        Array.isArray(parsed.plants) &&
        parsed.plants.some((p) => p.sku.startsWith('KNG-'));
      const hasLegacyNames =
        raw.includes('Budi Santoso') || raw.includes('Sari Wulandari');
      if (usesKanigaraCatalog && !hasLegacyNames && Array.isArray(parsed.inspections)) {
        return parsed;
      }
    }
  } catch {
    // Fallback to clean seed state if file cannot be read
  }
  const initial = createSeedState();
  saveState(initial);
  return initial;
}

function saveState(state: NurseryState): void {
  state.lastSyncedAt = new Date().toISOString();
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(DATA_FILE, JSON.stringify(state, null, 2), 'utf8');
  } catch {
    // Keep serving from in-memory state if disk write fails
  }
}

let store: NurseryState = loadState();

function signToken(user: DemoUser): string {
  const payloadObj = {
    ...user,
    exp: Date.now() + 24 * 60 * 60 * 1000,
  };
  const payload = Buffer.from(JSON.stringify(payloadObj)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${signature}`;
}

function verifyToken(token: string): DemoUser | null {
  const parts = token.split('.');
  if (parts.length !== 2) {
    return null;
  }
  const [payload, providedSig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');

  const providedBuf = Buffer.from(providedSig);
  const expectedBuf = Buffer.from(expectedSig);
  if (
    providedBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(providedBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    const decoded = JSON.parse(
      Buffer.from(payload, 'base64url').toString('utf8'),
    ) as DemoUser & { exp?: number };
    if (!decoded.exp || decoded.exp < Date.now()) {
      return null;
    }
    if (decoded.role !== 'owner' && decoded.role !== 'karyawan') {
      return null;
    }
    return {
      id: decoded.id,
      name: decoded.name,
      role: decoded.role,
      title: decoded.title,
      email: decoded.email,
    };
  } catch {
    return null;
  }
}

function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Sesi login diperlukan. Silakan masuk kembali.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  const user = verifyToken(token);
  if (!user) {
    res.status(401).json({ error: 'Token sesi tidak valid atau kedaluwarsa.' });
    return;
  }
  req.user = user;
  next();
}

function requireOwner(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): void {
  if (!req.user || req.user.role !== 'owner') {
    res.status(403).json({ error: 'Aksi ini khusus untuk akun Owner.' });
    return;
  }
  next();
}

function pushActivity(
  actor: DemoUser,
  type: ActivityItem['type'],
  summary: string,
  detail: string,
): void {
  store.activities.unshift({
    id: `act-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
    type,
    actorName: actor.name,
    actorRole: actor.role,
    summary,
    detail,
    createdAt: new Date().toISOString(),
  });
  if (store.activities.length > 80) {
    store.activities = store.activities.slice(0, 80);
  }
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  app.post('/api/auth/login', (req, res) => {
    const clientIp = req.ip || 'unknown';
    const now = Date.now();
    const record = failedLoginMap.get(clientIp);
    if (record && record.resetAt > now && record.count >= LOGIN_MAX_FAILURES) {
      res.status(429).json({
        error: 'Terlalu banyak percobaan login gagal. Silakan tunggu beberapa menit.',
      });
      return;
    }

    const accountId = sanitizeText(req.body?.accountId, 40);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const baseAccount = DEMO_ACCOUNTS[accountId];

    if (!baseAccount || !verifyAccountPassword(accountId, password)) {
      if (!record || record.resetAt <= now) {
        failedLoginMap.set(clientIp, {
          count: 1,
          resetAt: now + LOGIN_RATE_WINDOW_MS,
        });
      } else {
        record.count += 1;
      }
      res.status(401).json({
        error: 'Akun atau password tidak sesuai. Silakan periksa kembali password Anda.',
      });
      return;
    }

    failedLoginMap.delete(clientIp);
    const token = signToken(baseAccount);
    res.json({ token, user: baseAccount });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res) => {
    res.json({ user: req.user });
  });

  app.get('/api/state', requireAuth, (_req: AuthenticatedRequest, res) => {
    res.json(store);
  });

  app.post('/api/inspections', requireAuth, (req: AuthenticatedRequest, res) => {
    const actor = req.user!;
    const existingPlantId = sanitizeText(req.body?.existingPlantId, 64);
    const catalogSku = sanitizeText(req.body?.catalogSku, 32);
    const plantName = sanitizeText(req.body?.plantName, 80);
    const latinName = sanitizeText(req.body?.latinName, 100);
    const category = sanitizeText(req.body?.category, 40) || 'Tanaman Hias';
    const potSize = sanitizeText(req.body?.potSize, 24) || 'Pot 18cm';
    const rawImageUrl = sanitizeText(req.body?.imageUrl, 120);
    const safeImageUrl = /^\/assets\/catalog\/[a-z0-9_]+\.jpg$/i.test(rawImageUrl)
      ? rawImageUrl
      : undefined;
    const rackLocation = sanitizeText(req.body?.rackLocation, 40);
    const notes = sanitizeText(req.body?.notes, 280);
    const grade = req.body?.grade as RejectGrade;
    const defectReason = req.body?.defectReason as DefectReason;
    const qtyAdded = Number(req.body?.qtyAdded);
    const normalPrice = Number(req.body?.normalPrice);
    const rejectPrice = Number(req.body?.rejectPrice);

    if (!VALID_GRADES.includes(grade)) {
      res.status(400).json({ error: 'Grade tanaman tidak valid.' });
      return;
    }
    if (!VALID_DEFECTS.includes(defectReason)) {
      res.status(400).json({ error: 'Kategori kondisi reject tidak valid.' });
      return;
    }
    if (!Number.isInteger(qtyAdded) || qtyAdded < 1 || qtyAdded > 500) {
      res.status(400).json({ error: 'Jumlah tanaman harus bilangan bulat 1–500.' });
      return;
    }
    if (!Number.isFinite(normalPrice) || normalPrice < 5000 || normalPrice > 50000000) {
      res.status(400).json({ error: 'Harga normal tidak valid.' });
      return;
    }
    if (
      !Number.isFinite(rejectPrice) ||
      rejectPrice < 1000 ||
      rejectPrice > normalPrice
    ) {
      res.status(400).json({ error: 'Harga jual reject harus antara Rp1.000 dan harga normal.' });
      return;
    }
    if (!rackLocation) {
      res.status(400).json({ error: 'Lokasi rak wajib diisi.' });
      return;
    }

    const nowIso = new Date().toISOString();
    let targetPlant = existingPlantId
      ? store.plants.find((p) => p.id === existingPlantId)
      : catalogSku
        ? store.plants.find((p) => p.sku === catalogSku)
        : undefined;

    if (targetPlant) {
      targetPlant.stockQty += qtyAdded;
      targetPlant.grade = grade;
      targetPlant.defectSummary = defectReason;
      targetPlant.rackLocation = rackLocation;
      targetPlant.normalPrice = Math.round(normalPrice);
      targetPlant.rejectPrice = Math.round(rejectPrice);
      if (latinName && !targetPlant.latinName) {
        targetPlant.latinName = latinName;
      }
      if (safeImageUrl && !targetPlant.imageUrl) {
        targetPlant.imageUrl = safeImageUrl;
      }
      targetPlant.lastUpdatedAt = nowIso;
      targetPlant.lastUpdatedBy = actor.name;
    } else {
      if (plantName.length < 2) {
        res.status(400).json({ error: 'Nama tanaman wajib diisi minimal 2 karakter.' });
        return;
      }
      const nextNum = String(store.plants.length + 1).padStart(3, '0');
      const codePrefix = plantName
        .replace(/[^a-zA-Z]/g, '')
        .slice(0, 3)
        .toUpperCase()
        .padEnd(3, 'X');
      targetPlant = {
        id: `plt-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
        sku: catalogSku || `KNG-${codePrefix}-${nextNum}`,
        name: plantName,
        latinName: latinName || undefined,
        category,
        grade,
        defectSummary: defectReason,
        rackLocation,
        potSize,
        stockQty: qtyAdded,
        soldQty: 0,
        disposedQty: 0,
        normalPrice: Math.round(normalPrice),
        rejectPrice: Math.round(rejectPrice),
        imageUrl: safeImageUrl,
        lastUpdatedAt: nowIso,
        lastUpdatedBy: actor.name,
      };
      store.plants.unshift(targetPlant);
    }

    const isOwner = actor.role === 'owner';
    const inspection: InspectionRecord = {
      id: `ins-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
      plantId: targetPlant.id,
      plantName: targetPlant.name,
      sku: targetPlant.sku,
      grade,
      defectReason,
      qtyAdded,
      suggestedPrice: Math.round(rejectPrice),
      normalPrice: Math.round(normalPrice),
      rackLocation,
      notes: notes || 'Dicatat melalui pengecekan rutin kebun.',
      inspectorName: actor.name,
      inspectorRole: actor.role,
      inspectedAt: nowIso,
      verificationStatus: isOwner ? 'Terverifikasi' : 'Menunggu Verifikasi',
      verifiedBy: isOwner ? actor.name : undefined,
      verifiedAt: isOwner ? nowIso : undefined,
      ownerFeedback: isOwner ? 'Langsung diverifikasi oleh Owner.' : undefined,
    };

    store.inspections.unshift(inspection);
    pushActivity(
      actor,
      'inspection',
      `Pengecekan baru: ${qtyAdded} pot ${targetPlant.name} (${grade})`,
      `Kondisi: ${defectReason} · ${rackLocation} · ${
        isOwner ? 'Terverifikasi otomatis' : 'Menunggu verifikasi Owner'
      }.`,
    );

    saveState(store);
    res.status(201).json({ state: store, inspection });
  });

  app.patch(
    '/api/inspections/:id/verify',
    requireAuth,
    requireOwner,
    (req: AuthenticatedRequest, res) => {
      const actor = req.user!;
      const inspection = store.inspections.find((i) => i.id === req.params.id);
      if (!inspection) {
        res.status(404).json({ error: 'Data pengecekan tidak ditemukan.' });
        return;
      }

      const status = req.body?.status as VerificationStatus;
      if (status !== 'Terverifikasi' && status !== 'Perlu Tinjau Ulang') {
        res.status(400).json({ error: 'Status verifikasi tidak valid.' });
        return;
      }

      const feedback = sanitizeText(req.body?.feedback, 240);
      const approvedPrice = req.body?.approvedPrice !== undefined ? Number(req.body.approvedPrice) : undefined;

      inspection.verificationStatus = status;
      inspection.verifiedBy = actor.name;
      inspection.verifiedAt = new Date().toISOString();
      inspection.ownerFeedback =
        feedback ||
        (status === 'Terverifikasi'
          ? 'Disetujui Owner dan siap dijual sesuai harga tertera.'
          : 'Mohon cek ulang kondisi akar dan pemangkasan daun.');

      const linkedPlant = store.plants.find((p) => p.id === inspection.plantId);
      if (
        linkedPlant &&
        approvedPrice !== undefined &&
        Number.isFinite(approvedPrice) &&
        approvedPrice >= 1000 &&
        approvedPrice <= linkedPlant.normalPrice
      ) {
        linkedPlant.rejectPrice = Math.round(approvedPrice);
        linkedPlant.lastUpdatedAt = new Date().toISOString();
        linkedPlant.lastUpdatedBy = actor.name;
        inspection.suggestedPrice = Math.round(approvedPrice);
      }

      pushActivity(
        actor,
        'verification',
        `${status}: ${inspection.plantName} (${inspection.grade})`,
        inspection.ownerFeedback,
      );

      saveState(store);
      res.json({ state: store, inspection });
    },
  );

  app.patch('/api/plants/:id/stock', requireAuth, (req: AuthenticatedRequest, res) => {
    const actor = req.user!;
    const plant = store.plants.find((p) => p.id === req.params.id);
    if (!plant) {
      res.status(404).json({ error: 'Tanaman tidak ditemukan.' });
      return;
    }

    const delta = Number(req.body?.delta);
    const reason = sanitizeText(req.body?.reason, 180) || 'Penyesuaian stok opname';
    const nextGrade = req.body?.grade as RejectGrade | undefined;

    if (!Number.isInteger(delta) || delta < -200 || delta > 200) {
      res.status(400).json({ error: 'Perubahan stok harus bilangan bulat valid.' });
      return;
    }
    if (plant.stockQty + delta < 0) {
      res.status(400).json({ error: 'Stok tidak boleh menjadi negatif.' });
      return;
    }
    if (nextGrade !== undefined && !VALID_GRADES.includes(nextGrade)) {
      res.status(400).json({ error: 'Grade tujuan tidak valid.' });
      return;
    }

    const oldQty = plant.stockQty;
    plant.stockQty += delta;
    if (nextGrade) {
      plant.grade = nextGrade;
    }
    plant.lastUpdatedAt = new Date().toISOString();
    plant.lastUpdatedBy = actor.name;

    const directionLabel =
      delta > 0 ? `+${delta} pot` : delta < 0 ? `${delta} pot` : 'Ubah grade';
    pushActivity(
      actor,
      'stock_adjustment',
      `Update stok ${plant.name}: ${oldQty} → ${plant.stockQty} pot (${directionLabel})`,
      `Grade: ${plant.grade} · Alasan: ${reason}`,
    );

    saveState(store);
    res.json({ state: store, plant });
  });

  app.patch(
    '/api/plants/:id/pricing',
    requireAuth,
    requireOwner,
    (req: AuthenticatedRequest, res) => {
      const actor = req.user!;
      const plant = store.plants.find((p) => p.id === req.params.id);
      if (!plant) {
        res.status(404).json({ error: 'Tanaman tidak ditemukan.' });
        return;
      }

      const rejectPrice = Number(req.body?.rejectPrice);
      const grade = req.body?.grade as RejectGrade | undefined;
      const ownerPriceNote = sanitizeText(req.body?.ownerPriceNote, 200);

      if (
        !Number.isFinite(rejectPrice) ||
        rejectPrice < 1000 ||
        rejectPrice > plant.normalPrice
      ) {
        res
          .status(400)
          .json({ error: 'Harga jual reject harus antara Rp1.000 hingga harga normal.' });
        return;
      }
      if (grade !== undefined && !VALID_GRADES.includes(grade)) {
        res.status(400).json({ error: 'Grade tidak valid.' });
        return;
      }

      const prevPrice = plant.rejectPrice;
      plant.rejectPrice = Math.round(rejectPrice);
      if (grade) {
        plant.grade = grade;
      }
      plant.ownerPriceNote = ownerPriceNote || undefined;
      plant.lastUpdatedAt = new Date().toISOString();
      plant.lastUpdatedBy = actor.name;

      pushActivity(
        actor,
        'pricing',
        `Penyesuaian harga ${plant.name}: Rp${prevPrice.toLocaleString('id-ID')} → Rp${plant.rejectPrice.toLocaleString('id-ID')}`,
        ownerPriceNote
          ? `Catatan Owner: ${ownerPriceNote}`
          : `Grade aktif: ${plant.grade}.`,
      );

      saveState(store);
      res.json({ state: store, plant });
    },
  );

  app.post(
    '/api/plants/:id/dispose',
    requireAuth,
    requireOwner,
    (req: AuthenticatedRequest, res) => {
      const actor = req.user!;
      const plant = store.plants.find((p) => p.id === req.params.id);
      if (!plant) {
        res.status(404).json({ error: 'Tanaman tidak ditemukan.' });
        return;
      }
      const qty = Number(req.body?.qty);
      const reason = sanitizeText(req.body?.reason, 180) || 'Tidak layak pulih / dijadikan kompos';
      if (!Number.isInteger(qty) || qty < 1 || qty > plant.stockQty) {
        res.status(400).json({ error: 'Jumlah pemusnahan tidak valid atau melebihi stok.' });
        return;
      }

      plant.stockQty -= qty;
      plant.disposedQty += qty;
      plant.lastUpdatedAt = new Date().toISOString();
      plant.lastUpdatedBy = actor.name;

      pushActivity(
        actor,
        'disposal',
        `Pemusnahan / Kompos: ${qty} pot ${plant.name}`,
        `Alasan: ${reason} · Sisa stok: ${plant.stockQty} pot.`,
      );

      saveState(store);
      res.json({ state: store, plant });
    },
  );

  app.post('/api/sales', requireAuth, (req: AuthenticatedRequest, res) => {
    const actor = req.user!;
    const plantId = sanitizeText(req.body?.plantId, 64);
    const qty = Number(req.body?.qty);
    const buyerName = sanitizeText(req.body?.buyerName, 80);
    const buyerChannel = req.body?.buyerChannel as (typeof VALID_CHANNELS)[number];
    const paymentMethod = req.body?.paymentMethod as PaymentMethod;
    const notes = sanitizeText(req.body?.notes, 200);

    const plant = store.plants.find((p) => p.id === plantId);
    if (!plant) {
      res.status(404).json({ error: 'Tanaman tidak ditemukan di stok.' });
      return;
    }
    if (plant.grade === 'Karantina') {
      res
        .status(400)
        .json({ error: 'Tanaman di rak Karantina belum boleh dijual sebelum dipindahkan ke Grade B/C.' });
      return;
    }
    if (!Number.isInteger(qty) || qty < 1 || qty > plant.stockQty) {
      res
        .status(400)
        .json({ error: `Jumlah melebihi stok tersedia (${plant.stockQty} pot).` });
      return;
    }
    if (buyerName.length < 2) {
      res.status(400).json({ error: 'Nama pembeli wajib diisi minimal 2 karakter.' });
      return;
    }
    if (!VALID_PAYMENTS.includes(paymentMethod)) {
      res.status(400).json({ error: 'Metode pembayaran tidak valid.' });
      return;
    }
    if (!VALID_CHANNELS.includes(buyerChannel)) {
      res.status(400).json({ error: 'Kanal pembelian tidak valid.' });
      return;
    }

    const totalAmount = qty * plant.rejectPrice;
    const nextSeq = String(store.sales.length + 12).padStart(3, '0');
    const nowIso = new Date().toISOString();

    plant.stockQty -= qty;
    plant.soldQty += qty;
    plant.lastUpdatedAt = nowIso;
    plant.lastUpdatedBy = actor.name;

    const sale: SaleRecord = {
      id: `sal-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
      invoiceNumber: `FLS-2026-${nextSeq}`,
      plantId: plant.id,
      plantName: plant.name,
      sku: plant.sku,
      grade: plant.grade,
      qty,
      unitPrice: plant.rejectPrice,
      normalUnitPrice: plant.normalPrice,
      totalAmount,
      buyerName,
      buyerChannel,
      paymentMethod,
      sellerName: actor.name,
      sellerRole: actor.role,
      soldAt: nowIso,
      notes: notes || undefined,
    };

    store.sales.unshift(sale);
    pushActivity(
      actor,
      'sale',
      `Penjualan ${qty} pot ${plant.name} (Rp${totalAmount.toLocaleString('id-ID')})`,
      `Pembeli: ${buyerName} (${buyerChannel}) · ${paymentMethod} · ${sale.invoiceNumber}`,
    );

    saveState(store);
    res.status(201).json({ state: store, sale });
  });

  app.post('/api/notes', requireAuth, (req: AuthenticatedRequest, res) => {
    const actor = req.user!;
    const title = sanitizeText(req.body?.title, 100);
    const message = sanitizeText(req.body?.message, 320);

    if (message.length < 3) {
      res.status(400).json({ error: 'Isi catatan minimal 3 karakter.' });
      return;
    }

    const defaultTitle =
      actor.role === 'owner'
        ? 'Arahan dari Owner'
        : 'Laporan Lapangan Karyawan';

    pushActivity(actor, 'note', title || defaultTitle, message);
    saveState(store);
    res.status(201).json({ state: store });
  });

  app.post(
    '/api/demo/reset',
    requireAuth,
    requireOwner,
    (req: AuthenticatedRequest, res) => {
      const actor = req.user!;
      store = createSeedState();
      pushActivity(
        actor,
        'note',
        'Data demo dikembalikan ke kondisi awal',
        'Seluruh stok contoh, riwayat pengecekan, dan transaksi telah disegarkan.',
      );
      saveState(store);
      res.json({ state: store });
    },
  );

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FloraSort server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
