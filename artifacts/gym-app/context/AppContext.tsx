import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import type {
  AttendanceRecord,
  Challenge,
  Member,
  MemberStatus,
  NutritionLog,
  SubscriptionPlan,
  UserRole,
} from '@/types';
import { isSyncConfigured, sync as syncWithServer } from '@/services/SyncService';

const STORAGE_KEYS = {
  MEMBERS: 'gym_members',
  PLANS: 'gym_plans',
  CHALLENGES: 'gym_challenges',
  ATTENDANCE: 'gym_attendance',
  NUTRITION: 'gym_nutrition',
  ROLE: 'gym_role',
  CURRENT_MEMBER: 'gym_current_member',
  ADMIN_PIN: 'gym_admin_pin',
  LAST_SYNCED_AT: 'gym_last_synced_at',
  DELETED_MEMBERS: 'gym_deleted_members',
};

const DEFAULT_ADMIN_PIN = '1234';

const today = new Date();
const addDays = (d: Date, days: number) => {
  const r = new Date(d);
  r.setDate(r.getDate() + days);
  return r.toISOString().split('T')[0];
};
const subDays = (d: Date, days: number) => {
  const r = new Date(d);
  r.setDate(r.getDate() - days);
  return r.toISOString().split('T')[0];
};
const td = today.toISOString().split('T')[0];

const DEFAULT_PLANS: SubscriptionPlan[] = [
  { id: 'p1', name: 'Monthly', duration: 30, price: 49, benefits: ['Full gym access', 'Locker room', 'Group classes'] },
  { id: 'p2', name: 'Quarterly', duration: 90, price: 129, benefits: ['Full gym access', 'Locker room', 'Group classes', 'Personal trainer session x1'] },
  { id: 'p3', name: 'Half-Yearly', duration: 180, price: 229, benefits: ['Full gym access', 'Locker room', 'Group classes', 'PT sessions x3', 'Diet plan'] },
  { id: 'p4', name: 'Annual', duration: 365, price: 399, benefits: ['Full gym access', 'Locker room', 'Group classes', 'PT sessions x12', 'Diet plan', 'Body assessment'] },
];

const DEFAULT_MEMBERS: Member[] = [
  {
    id: 'm1', fullName: 'Alex Johnson', phone: '555-0101', email: 'alex@email.com', age: 28,
    gender: 'male', height: 180, weight: 82, membershipId: 'GYM-001', joinDate: subDays(today, 90),
    emergencyContact: '555-0200', medicalNotes: '', planId: 'p2',
    subscriptionStart: subDays(today, 90), subscriptionEnd: addDays(today, 5), status: 'active',
    goals: [{ id: 'g1', type: 'muscle_gain', targetValue: 90, currentValue: 82, unit: 'kg' }],
    measurements: [{ id: 'ms1', date: subDays(today, 30), weight: 80, chest: 102, waist: 84, arms: 36, thighs: 56, bodyFat: 18 }],
  },
  {
    id: 'm2', fullName: 'Samira Patel', phone: '555-0102', email: 'samira@email.com', age: 32,
    gender: 'female', height: 165, weight: 68, membershipId: 'GYM-002', joinDate: subDays(today, 200),
    emergencyContact: '555-0201', medicalNotes: '', planId: 'p3',
    subscriptionStart: subDays(today, 30), subscriptionEnd: addDays(today, 2), status: 'active',
    goals: [{ id: 'g2', type: 'weight_loss', targetValue: 60, currentValue: 68, unit: 'kg' }],
    measurements: [{ id: 'ms2', date: subDays(today, 15), weight: 70, chest: 88, waist: 72, arms: 29, thighs: 54, bodyFat: 24 }],
  },
  {
    id: 'm3', fullName: 'Marcus Lee', phone: '555-0103', email: 'marcus@email.com', age: 25,
    gender: 'male', height: 175, weight: 75, membershipId: 'GYM-003', joinDate: subDays(today, 365),
    emergencyContact: '555-0202', medicalNotes: 'Lower back caution', planId: 'p4',
    subscriptionStart: subDays(today, 365), subscriptionEnd: addDays(today, 60), status: 'active',
    goals: [{ id: 'g3', type: 'strength', targetValue: 150, currentValue: 120, unit: 'kg squat' }],
    measurements: [{ id: 'ms3', date: td, weight: 75, chest: 98, waist: 80, arms: 35, thighs: 57, bodyFat: 14 }],
  },
  {
    id: 'm4', fullName: 'Priya Sharma', phone: '555-0104', email: 'priya@email.com', age: 29,
    gender: 'female', height: 160, weight: 58, membershipId: 'GYM-004', joinDate: subDays(today, 120),
    emergencyContact: '555-0203', medicalNotes: '', planId: 'p1',
    subscriptionStart: subDays(today, 45), subscriptionEnd: subDays(today, 15), status: 'expired',
    goals: [{ id: 'g4', type: 'endurance', targetValue: 10, currentValue: 5, unit: 'km run' }],
    measurements: [],
  },
  {
    id: 'm5', fullName: 'Daniel Kim', phone: '555-0105', email: 'daniel@email.com', age: 35,
    gender: 'male', height: 178, weight: 88, membershipId: 'GYM-005', joinDate: subDays(today, 300),
    emergencyContact: '555-0204', medicalNotes: 'Hypertension', planId: 'p4',
    subscriptionStart: subDays(today, 300), subscriptionEnd: addDays(today, 65), status: 'active',
    goals: [{ id: 'g5', type: 'fat_loss', targetValue: 15, currentValue: 22, unit: '% body fat' }],
    measurements: [{ id: 'ms5', date: td, weight: 88, chest: 106, waist: 92, arms: 38, thighs: 60, bodyFat: 22 }],
  },
  {
    id: 'm6', fullName: 'Isabella Cruz', phone: '555-0106', email: 'isabella@email.com', age: 22,
    gender: 'female', height: 168, weight: 62, membershipId: 'GYM-006', joinDate: subDays(today, 60),
    emergencyContact: '555-0205', medicalNotes: '', planId: 'p2',
    subscriptionStart: subDays(today, 60), subscriptionEnd: addDays(today, 30), status: 'active',
    goals: [{ id: 'g6', type: 'muscle_gain', targetValue: 65, currentValue: 62, unit: 'kg' }],
    measurements: [],
  },
  {
    id: 'm7', fullName: 'James Wilson', phone: '555-0107', email: 'james@email.com', age: 41,
    gender: 'male', height: 182, weight: 95, membershipId: 'GYM-007', joinDate: subDays(today, 500),
    emergencyContact: '555-0206', medicalNotes: 'Knee surgery history', planId: 'p4',
    subscriptionStart: subDays(today, 200), subscriptionEnd: addDays(today, 165), status: 'active',
    goals: [{ id: 'g7', type: 'weight_loss', targetValue: 85, currentValue: 95, unit: 'kg' }],
    measurements: [{ id: 'ms7', date: td, weight: 95, chest: 110, waist: 96, arms: 40, thighs: 62, bodyFat: 26 }],
  },
  {
    id: 'm8', fullName: 'Aisha Rahman', phone: '555-0108', email: 'aisha@email.com', age: 27,
    gender: 'female', height: 162, weight: 55, membershipId: 'GYM-008', joinDate: subDays(today, 400),
    emergencyContact: '555-0207', medicalNotes: '', planId: 'p3',
    subscriptionStart: subDays(today, 150), subscriptionEnd: addDays(today, 6), status: 'active',
    goals: [{ id: 'g8', type: 'strength', targetValue: 60, currentValue: 45, unit: 'kg bench' }],
    measurements: [],
  },
  {
    id: 'm9', fullName: 'Robert Chen', phone: '555-0109', email: 'robert@email.com', age: 38,
    gender: 'male', height: 170, weight: 78, membershipId: 'GYM-009', joinDate: subDays(today, 150),
    emergencyContact: '555-0208', medicalNotes: 'Diabetes type 2', planId: 'p1',
    subscriptionStart: subDays(today, 60), subscriptionEnd: subDays(today, 30), status: 'suspended',
    goals: [],
    measurements: [],
  },
  {
    id: 'm10', fullName: 'Nina Thompson', phone: '555-0110', email: 'nina@email.com', age: 31,
    gender: 'female', height: 170, weight: 65, membershipId: 'GYM-010', joinDate: subDays(today, 250),
    emergencyContact: '555-0209', medicalNotes: '', planId: 'p3',
    subscriptionStart: subDays(today, 10), subscriptionEnd: addDays(today, 170), status: 'active',
    goals: [{ id: 'g10', type: 'endurance', targetValue: 42, currentValue: 21, unit: 'km marathon' }],
    measurements: [{ id: 'ms10', date: td, weight: 65, chest: 90, waist: 68, arms: 28, thighs: 52, bodyFat: 20 }],
  },
];

const DEFAULT_CHALLENGES: Challenge[] = [
  {
    id: 'c1', name: '100 Pushups Challenge', description: 'Complete 100 pushups every day for 30 days',
    type: 'pushups', target: 3000, unit: 'reps', reward: 'Free PT Session',
    startDate: subDays(today, 10), endDate: addDays(today, 20),
    participants: [
      { memberId: 'm1', memberName: 'Alex Johnson', progress: 1100, joinedAt: subDays(today, 10) },
      { memberId: 'm3', memberName: 'Marcus Lee', progress: 980, joinedAt: subDays(today, 10) },
      { memberId: 'm5', memberName: 'Daniel Kim', progress: 850, joinedAt: subDays(today, 9) },
      { memberId: 'm6', memberName: 'Isabella Cruz', progress: 720, joinedAt: subDays(today, 8) },
      { memberId: 'm7', memberName: 'James Wilson', progress: 600, joinedAt: subDays(today, 7) },
    ],
  },
  {
    id: 'c2', name: '30-Day Weight Loss', description: 'Lose the most body weight percentage in 30 days',
    type: 'weight_loss', target: 5, unit: 'kg', reward: '1-Month Free Membership',
    startDate: subDays(today, 5), endDate: addDays(today, 25),
    participants: [
      { memberId: 'm2', memberName: 'Samira Patel', progress: 2, joinedAt: subDays(today, 5) },
      { memberId: 'm4', memberName: 'Priya Sharma', progress: 1.5, joinedAt: subDays(today, 4) },
      { memberId: 'm7', memberName: 'James Wilson', progress: 1.2, joinedAt: subDays(today, 5) },
    ],
  },
  {
    id: 'c3', name: 'Most Gym Visits', description: 'Attend the gym the most times this month',
    type: 'attendance', target: 25, unit: 'visits', reward: 'Gym Merchandise Pack',
    startDate: subDays(today, 15), endDate: addDays(today, 15),
    participants: [
      { memberId: 'm3', memberName: 'Marcus Lee', progress: 15, joinedAt: subDays(today, 15) },
      { memberId: 'm8', memberName: 'Aisha Rahman', progress: 13, joinedAt: subDays(today, 14) },
      { memberId: 'm1', memberName: 'Alex Johnson', progress: 11, joinedAt: subDays(today, 15) },
      { memberId: 'm10', memberName: 'Nina Thompson', progress: 10, joinedAt: subDays(today, 12) },
    ],
  },
];

const generateAttendance = (): AttendanceRecord[] => {
  const records: AttendanceRecord[] = [];
  const memberIds = ['m1', 'm3', 'm5', 'm6', 'm7', 'm8', 'm10'];
  for (const mid of memberIds) {
    const days = mid === 'm3' ? 15 : mid === 'm8' ? 13 : 8;
    for (let i = 0; i < days; i++) {
      records.push({
        id: `att_${mid}_${i}`,
        memberId: mid,
        date: subDays(today, i),
        checkInTime: '08:30',
      });
    }
  }
  return records;
};

export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'error' | 'offline';

type AppContextType = {
  role: UserRole;
  setRole: (r: UserRole) => void;
  currentMemberId: string;
  setCurrentMemberId: (id: string) => void;
  members: Member[];
  plans: SubscriptionPlan[];
  challenges: Challenge[];
  attendance: AttendanceRecord[];
  nutritionLogs: NutritionLog[];
  addMember: (m: Member) => void;
  updateMember: (m: Member) => void;
  deleteMember: (id: string) => void;
  updateMemberStatus: (id: string, status: MemberStatus) => void;
  joinChallenge: (challengeId: string, memberId: string, memberName: string) => void;
  updateChallengeProgress: (challengeId: string, memberId: string, progress: number) => void;
  checkIn: (memberId: string) => void;
  logNutrition: (log: NutritionLog) => void;
  getExpiringMembers: (days: number) => Member[];
  getMemberAttendance: (memberId: string) => AttendanceRecord[];
  getMemberStreak: (memberId: string) => number;
  isLoaded: boolean;
  verifyAdminPin: (pin: string) => boolean;
  changeAdminPin: (oldPin: string, newPin: string) => boolean;
  syncStatus: SyncStatus;
  lastSyncedAt: string | null;
  triggerSync: () => void;
};

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [role, setRoleState] = useState<UserRole>('member');
  const [adminPin, setAdminPinState] = useState<string>(DEFAULT_ADMIN_PIN);
  const [currentMemberId, setCurrentMemberIdState] = useState<string>('m1');
  const [members, setMembers] = useState<Member[]>(DEFAULT_MEMBERS);
  const [plans, setPlans] = useState<SubscriptionPlan[]>(DEFAULT_PLANS);
  const [challenges, setChallenges] = useState<Challenge[]>(DEFAULT_CHALLENGES);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>(generateAttendance());
  const [nutritionLogs, setNutritionLogs] = useState<NutritionLog[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [deletedMemberIds, setDeletedMemberIds] = useState<string[]>([]);

  const isSyncing = useRef(false);

  const stateRef = useRef({ members, plans, challenges, attendance, nutritionLogs, adminPin, deletedMemberIds, lastSyncedAt });
  useEffect(() => {
    stateRef.current = { members, plans, challenges, attendance, nutritionLogs, adminPin, deletedMemberIds, lastSyncedAt };
  }, [members, plans, challenges, attendance, nutritionLogs, adminPin, deletedMemberIds, lastSyncedAt]);

  useEffect(() => {
    const load = async () => {
      try {
        const [roleStr, memberStr, plansStr, challengeStr, attendanceStr, nutritionStr, currentMemberStr, pinStr, syncedAtStr, deletedStr] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.ROLE),
          AsyncStorage.getItem(STORAGE_KEYS.MEMBERS),
          AsyncStorage.getItem(STORAGE_KEYS.PLANS),
          AsyncStorage.getItem(STORAGE_KEYS.CHALLENGES),
          AsyncStorage.getItem(STORAGE_KEYS.ATTENDANCE),
          AsyncStorage.getItem(STORAGE_KEYS.NUTRITION),
          AsyncStorage.getItem(STORAGE_KEYS.CURRENT_MEMBER),
          AsyncStorage.getItem(STORAGE_KEYS.ADMIN_PIN),
          AsyncStorage.getItem(STORAGE_KEYS.LAST_SYNCED_AT),
          AsyncStorage.getItem(STORAGE_KEYS.DELETED_MEMBERS),
        ]);
        if (roleStr) setRoleState(roleStr as UserRole);
        if (memberStr) setMembers(JSON.parse(memberStr));
        if (plansStr) setPlans(JSON.parse(plansStr));
        if (challengeStr) setChallenges(JSON.parse(challengeStr));
        if (attendanceStr) setAttendance(JSON.parse(attendanceStr));
        if (nutritionStr) setNutritionLogs(JSON.parse(nutritionStr));
        if (currentMemberStr) setCurrentMemberIdState(currentMemberStr);
        if (pinStr) setAdminPinState(pinStr);
        if (syncedAtStr) {
          setLastSyncedAt(syncedAtStr);
          setSyncStatus('synced');
        }
        if (deletedStr) setDeletedMemberIds(JSON.parse(deletedStr));
      } catch {}
      setIsLoaded(true);
    };
    load();
  }, []);

  const persist = useCallback(async (key: string, value: unknown) => {
    try { await AsyncStorage.setItem(key, JSON.stringify(value)); } catch {}
  }, []);

  const triggerSync = useCallback(() => {
    if (!isSyncConfigured() || !isLoaded || isSyncing.current) return;
    isSyncing.current = true;
    setSyncStatus('syncing');

    const { members: m, plans: p, challenges: c, attendance: a, nutritionLogs: nl, adminPin: ap, deletedMemberIds: delIds, lastSyncedAt: lastSynced } = stateRef.current;

    syncWithServer({ members: m, plans: p, challenges: c, attendance: a, nutritionLogs: nl, adminPin: ap, deletedMemberIds: delIds, lastSyncedAt: lastSynced })
      .then(async (result) => {
        if (!result) {
          setSyncStatus('offline');
          return;
        }
        const { mergedState, syncedAt } = result;
        setMembers(mergedState.members);
        if (mergedState.plans.length > 0) setPlans(mergedState.plans);
        setChallenges(mergedState.challenges);
        setAttendance(mergedState.attendance);
        setNutritionLogs(mergedState.nutritionLogs);
        if (mergedState.adminPin && mergedState.adminPin !== stateRef.current.adminPin) {
          setAdminPinState(mergedState.adminPin);
          await AsyncStorage.setItem(STORAGE_KEYS.ADMIN_PIN, mergedState.adminPin);
        }
        const sentDelIds = delIds;
        const remainingDelIds = stateRef.current.deletedMemberIds.filter(id => !sentDelIds.includes(id));
        setDeletedMemberIds(remainingDelIds);
        const persistOps: Promise<void>[] = [
          AsyncStorage.setItem(STORAGE_KEYS.MEMBERS, JSON.stringify(mergedState.members)),
          AsyncStorage.setItem(STORAGE_KEYS.PLANS, JSON.stringify(mergedState.plans)),
          AsyncStorage.setItem(STORAGE_KEYS.CHALLENGES, JSON.stringify(mergedState.challenges)),
          AsyncStorage.setItem(STORAGE_KEYS.ATTENDANCE, JSON.stringify(mergedState.attendance)),
          AsyncStorage.setItem(STORAGE_KEYS.NUTRITION, JSON.stringify(mergedState.nutritionLogs)),
          AsyncStorage.setItem(STORAGE_KEYS.LAST_SYNCED_AT, syncedAt),
        ];
        if (remainingDelIds.length > 0) {
          persistOps.push(AsyncStorage.setItem(STORAGE_KEYS.DELETED_MEMBERS, JSON.stringify(remainingDelIds)));
        } else {
          persistOps.push(AsyncStorage.removeItem(STORAGE_KEYS.DELETED_MEMBERS));
        }
        await Promise.all(persistOps);
        setLastSyncedAt(syncedAt);
        setSyncStatus('synced');
      })
      .catch(() => {
        setSyncStatus('error');
      })
      .finally(() => {
        isSyncing.current = false;
      });
  }, [isLoaded]);

  useEffect(() => {
    if (!isLoaded || !isSyncConfigured()) return;

    triggerSync();

    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') triggerSync();
    });

    const interval = setInterval(() => {
      triggerSync();
    }, 60_000);

    return () => {
      subscription.remove();
      clearInterval(interval);
    };
  }, [isLoaded, triggerSync]);

  const setRole = useCallback((r: UserRole) => {
    setRoleState(r);
    AsyncStorage.setItem(STORAGE_KEYS.ROLE, r).catch(() => {});
  }, []);

  const verifyAdminPin = useCallback((pin: string): boolean => {
    return pin === adminPin;
  }, [adminPin]);

  const changeAdminPin = useCallback((oldPin: string, newPin: string): boolean => {
    if (oldPin !== adminPin) return false;
    setAdminPinState(newPin);
    AsyncStorage.setItem(STORAGE_KEYS.ADMIN_PIN, newPin).catch(() => {});
    return true;
  }, [adminPin]);

  const setCurrentMemberId = useCallback((id: string) => {
    setCurrentMemberIdState(id);
    AsyncStorage.setItem(STORAGE_KEYS.CURRENT_MEMBER, id).catch(() => {});
  }, []);

  const addMember = useCallback((m: Member) => {
    const stamped = { ...m, updatedAt: new Date().toISOString() };
    setMembers(prev => {
      const next = [...prev, stamped];
      persist(STORAGE_KEYS.MEMBERS, next);
      return next;
    });
  }, [persist]);

  const updateMember = useCallback((m: Member) => {
    const stamped = { ...m, updatedAt: new Date().toISOString() };
    setMembers(prev => {
      const next = prev.map(x => x.id === stamped.id ? stamped : x);
      persist(STORAGE_KEYS.MEMBERS, next);
      return next;
    });
  }, [persist]);

  const deleteMember = useCallback((id: string) => {
    setMembers(prev => {
      const next = prev.filter(x => x.id !== id);
      persist(STORAGE_KEYS.MEMBERS, next);
      return next;
    });
    setDeletedMemberIds(prev => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      AsyncStorage.setItem(STORAGE_KEYS.DELETED_MEMBERS, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, [persist]);

  const updateMemberStatus = useCallback((id: string, status: MemberStatus) => {
    setMembers(prev => {
      const next = prev.map(x => x.id === id ? { ...x, status, updatedAt: new Date().toISOString() } : x);
      persist(STORAGE_KEYS.MEMBERS, next);
      return next;
    });
  }, [persist]);

  const joinChallenge = useCallback((challengeId: string, memberId: string, memberName: string) => {
    setChallenges(prev => {
      const next = prev.map(c => {
        if (c.id !== challengeId) return c;
        if (c.participants.some(p => p.memberId === memberId)) return c;
        return {
          ...c,
          participants: [...c.participants, { memberId, memberName, progress: 0, joinedAt: td }],
          updatedAt: new Date().toISOString(),
        };
      });
      persist(STORAGE_KEYS.CHALLENGES, next);
      return next;
    });
  }, [persist]);

  const updateChallengeProgress = useCallback((challengeId: string, memberId: string, progress: number) => {
    setChallenges(prev => {
      const next = prev.map(c => {
        if (c.id !== challengeId) return c;
        return {
          ...c,
          participants: c.participants.map(p =>
            p.memberId === memberId ? { ...p, progress } : p
          ),
          updatedAt: new Date().toISOString(),
        };
      });
      persist(STORAGE_KEYS.CHALLENGES, next);
      return next;
    });
  }, [persist]);

  const checkIn = useCallback((memberId: string) => {
    setAttendance(prev => {
      const alreadyCheckedIn = prev.some(r => r.memberId === memberId && r.date === td);
      if (alreadyCheckedIn) return prev;
      const record: AttendanceRecord = {
        id: `${memberId}_${td}_${Date.now()}`,
        memberId,
        date: td,
        checkInTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        updatedAt: new Date().toISOString(),
      };
      const next = [record, ...prev];
      persist(STORAGE_KEYS.ATTENDANCE, next);
      return next;
    });
  }, [persist]);

  const logNutrition = useCallback((log: NutritionLog) => {
    const stamped = { ...log, updatedAt: new Date().toISOString() };
    setNutritionLogs(prev => {
      const next = [...prev.filter(l => !(l.memberId === stamped.memberId && l.date === stamped.date)), stamped];
      persist(STORAGE_KEYS.NUTRITION, next);
      return next;
    });
  }, [persist]);

  const getExpiringMembers = useCallback((days: number) => {
    return members.filter(m => {
      if (m.status !== 'active') return false;
      const end = new Date(m.subscriptionEnd);
      const diff = Math.ceil((end.getTime() - Date.now()) / 86400000);
      return diff >= 0 && diff <= days;
    });
  }, [members]);

  const getMemberAttendance = useCallback((memberId: string) => {
    return attendance.filter(r => r.memberId === memberId).sort((a, b) => b.date.localeCompare(a.date));
  }, [attendance]);

  const getMemberStreak = useCallback((memberId: string) => {
    const dates = attendance
      .filter(r => r.memberId === memberId)
      .map(r => r.date)
      .sort()
      .reverse();
    if (!dates.length) return 0;
    let streak = 0;
    const check = new Date();
    for (const d of dates) {
      const expected = check.toISOString().split('T')[0];
      if (d === expected) {
        streak++;
        check.setDate(check.getDate() - 1);
      } else {
        break;
      }
    }
    return streak;
  }, [attendance]);

  return (
    <AppContext.Provider value={{
      role, setRole,
      currentMemberId, setCurrentMemberId,
      members, plans, challenges, attendance, nutritionLogs,
      addMember, updateMember, deleteMember, updateMemberStatus,
      joinChallenge, updateChallengeProgress,
      checkIn, logNutrition,
      getExpiringMembers, getMemberAttendance, getMemberStreak,
      isLoaded,
      verifyAdminPin, changeAdminPin,
      syncStatus, lastSyncedAt, triggerSync,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be inside AppProvider');
  return ctx;
}

export function useIsAdmin() {
  return useApp().role === 'admin';
}
