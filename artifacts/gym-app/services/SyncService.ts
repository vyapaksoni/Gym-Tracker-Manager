import type { AttendanceRecord, Challenge, Member, NutritionLog, SubscriptionPlan } from '@/types';

const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? '').replace(/\/$/, '');
const API_KEY = process.env.EXPO_PUBLIC_API_KEY ?? '';

export function isSyncConfigured(): boolean {
  return API_URL.length > 0 && API_KEY.length > 0;
}

export type SyncPayload = {
  members: Member[];
  plans: SubscriptionPlan[];
  challenges: Challenge[];
  attendance: AttendanceRecord[];
  nutritionLogs: NutritionLog[];
  adminPin?: string;
  deletedMemberIds?: string[];
  lastSyncedAt?: string | null;
};

export type SyncResult = {
  mergedState: {
    members: Member[];
    plans: SubscriptionPlan[];
    challenges: Challenge[];
    attendance: AttendanceRecord[];
    nutritionLogs: NutritionLog[];
    adminPin?: string;
  };
  syncedAt: string;
};

export async function sync(payload: SyncPayload): Promise<SyncResult | null> {
  if (!isSyncConfigured()) return null;

  let response: Response;
  try {
    response = await fetch(`${API_URL}/api/sync`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': API_KEY,
      },
      body: JSON.stringify(payload),
    });
  } catch {
    return null;
  }

  if (!response.ok) {
    const text = await response.text().catch(() => response.status.toString());
    throw new Error(`Sync HTTP ${response.status}: ${text}`);
  }

  const data = await response.json() as {
    members: Member[];
    plans: SubscriptionPlan[];
    challenges: Challenge[];
    attendance: AttendanceRecord[];
    nutritionLogs: NutritionLog[];
    adminPin?: string | null;
    syncedAt: string;
  };

  return {
    mergedState: {
      members: (data.members ?? []).map(m => ({
        ...m,
        emergencyContact: m.emergencyContact ?? '',
        medicalNotes: m.medicalNotes ?? '',
        goals: m.goals ?? [],
        measurements: m.measurements ?? [],
      })),
      plans: data.plans ?? [],
      challenges: (data.challenges ?? []).map(c => ({
        ...c,
        participants: c.participants ?? [],
      })),
      attendance: data.attendance ?? [],
      nutritionLogs: data.nutritionLogs ?? [],
      adminPin: data.adminPin ?? undefined,
    },
    syncedAt: data.syncedAt,
  };
}
