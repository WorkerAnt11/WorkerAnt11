import type {
  DefectReason,
  DemoUser,
  InspectionRecord,
  NurseryState,
  PaymentMethod,
  RejectGrade,
  SaleRecord,
  VerificationStatus,
} from '../types/nursery';

let activeToken: string | null = null;

export function setAuthToken(token: string | null): void {
  activeToken = token;
}

export function getAuthToken(): string | null {
  return activeToken;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (activeToken) {
    headers.set('Authorization', `Bearer ${activeToken}`);
  }

  const res = await fetch(path, {
    ...options,
    headers,
  });

  const data = (await res.json().catch(() => ({}))) as { error?: string } & T;
  if (!res.ok) {
    throw new Error(data.error || `Permintaan gagal (${res.status})`);
  }
  return data;
}

export async function loginAccount(
  accountId: string,
  password: string,
): Promise<{ token: string; user: DemoUser }> {
  const result = await request<{ token: string; user: DemoUser }>(
    '/api/auth/login',
    {
      method: 'POST',
      body: JSON.stringify({ accountId, password }),
    },
  );
  setAuthToken(result.token);
  return result;
}

export async function fetchNurseryState(): Promise<NurseryState> {
  return request<NurseryState>('/api/state');
}

export async function createInspection(payload: {
  existingPlantId?: string;
  catalogSku?: string;
  plantName: string;
  latinName?: string;
  category?: string;
  potSize?: string;
  imageUrl?: string;
  grade: RejectGrade;
  defectReason: DefectReason;
  qtyAdded: number;
  normalPrice: number;
  rejectPrice: number;
  rackLocation: string;
  notes: string;
}): Promise<{ state: NurseryState; inspection: InspectionRecord }> {
  return request('/api/inspections', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function verifyInspection(
  inspectionId: string,
  payload: {
    status: VerificationStatus;
    feedback?: string;
    approvedPrice?: number;
  },
): Promise<{ state: NurseryState; inspection: InspectionRecord }> {
  return request(`/api/inspections/${encodeURIComponent(inspectionId)}/verify`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function adjustPlantStock(
  plantId: string,
  payload: {
    delta: number;
    reason: string;
    grade?: RejectGrade;
  },
): Promise<{ state: NurseryState }> {
  return request(`/api/plants/${encodeURIComponent(plantId)}/stock`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function updatePlantPricing(
  plantId: string,
  payload: {
    rejectPrice: number;
    grade?: RejectGrade;
    ownerPriceNote?: string;
  },
): Promise<{ state: NurseryState }> {
  return request(`/api/plants/${encodeURIComponent(plantId)}/pricing`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function disposePlantStock(
  plantId: string,
  payload: {
    qty: number;
    reason: string;
  },
): Promise<{ state: NurseryState }> {
  return request(`/api/plants/${encodeURIComponent(plantId)}/dispose`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function recordSale(payload: {
  plantId: string;
  qty: number;
  buyerName: string;
  buyerChannel: 'Datang Langsung' | 'WhatsApp' | 'Reseller';
  paymentMethod: PaymentMethod;
  notes?: string;
}): Promise<{ state: NurseryState; sale: SaleRecord }> {
  return request('/api/sales', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function postTeamNote(payload: {
  title: string;
  message: string;
}): Promise<{ state: NurseryState }> {
  return request('/api/notes', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function resetDemoData(): Promise<{ state: NurseryState }> {
  return request('/api/demo/reset', {
    method: 'POST',
  });
}
