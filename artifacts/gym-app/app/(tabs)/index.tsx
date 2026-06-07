import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useMemo } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp, useIsAdmin } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';
import { SectionHeader } from '@/components/SectionHeader';
import { StatsCard } from '@/components/StatsCard';
import { isSyncConfigured } from '@/services/SyncService';

const SYNC_ENABLED = isSyncConfigured();

function formatSyncTime(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return 'just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24) return `${diffH}h ago`;
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

function SyncIndicator() {
  const { syncStatus, lastSyncedAt, triggerSync } = useApp();
  const colors = useColors();

  if (!SYNC_ENABLED) return null;

  if (syncStatus === 'syncing') {
    return (
      <View style={styles.syncRow}>
        <ActivityIndicator size={10} color={colors.mutedForeground} />
        <Text style={[styles.syncText, { color: colors.mutedForeground }]}>Syncing…</Text>
      </View>
    );
  }

  if (syncStatus === 'offline') {
    return (
      <View style={styles.syncRow}>
        <View style={[styles.syncDot, { backgroundColor: colors.mutedForeground }]} />
        <Text style={[styles.syncText, { color: colors.mutedForeground }]}>Offline</Text>
      </View>
    );
  }

  if (syncStatus === 'error') {
    return (
      <Pressable style={styles.syncRow} onPress={triggerSync}>
        <View style={[styles.syncDot, { backgroundColor: colors.destructive }]} />
        <Text style={[styles.syncText, { color: colors.destructive }]}>Sync error – tap to retry</Text>
      </Pressable>
    );
  }

  if (syncStatus === 'synced' && lastSyncedAt) {
    return (
      <Pressable style={styles.syncRow} onPress={triggerSync}>
        <View style={[styles.syncDot, { backgroundColor: colors.success }]} />
        <Text style={[styles.syncText, { color: colors.mutedForeground }]}>
          Synced {formatSyncTime(lastSyncedAt)}
        </Text>
      </Pressable>
    );
  }

  return (
    <Pressable style={styles.syncRow} onPress={triggerSync}>
      <Feather name="refresh-cw" size={10} color={colors.mutedForeground} />
      <Text style={[styles.syncText, { color: colors.mutedForeground }]}>Tap to sync</Text>
    </Pressable>
  );
}

export default function DashboardScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isAdmin = useIsAdmin();
  const { members, challenges, attendance, getExpiringMembers } = useApp();

  const stats = useMemo(() => {
    const active = members.filter(m => m.status === 'active').length;
    const expired = members.filter(m => m.status === 'expired').length;
    const suspended = members.filter(m => m.status === 'suspended').length;
    const expiring7 = getExpiringMembers(7).length;
    const todayStr = new Date().toISOString().split('T')[0];
    const todayCount = attendance.filter(a => a.date === todayStr).length;
    return { total: members.length, active, expired, suspended, expiring7, todayCount };
  }, [members, attendance, getExpiringMembers]);

  const alerts = useMemo(() => getExpiringMembers(7), [getExpiringMembers]);

  function daysLeft(d: string) {
    return Math.ceil((new Date(d).getTime() - Date.now()) / 86400000);
  }

  return (
    <ScrollView
      style={[styles.scroll, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: Platform.OS === 'web' ? insets.top + 67 : 16,
          paddingBottom: insets.bottom + 100,
        },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.topRow}>
        <View>
          <Text style={[styles.greeting, { color: colors.mutedForeground }]}>Good morning</Text>
          <Text style={[styles.gymName, { color: colors.foreground }]}>EnergyFitness</Text>
          <SyncIndicator />
        </View>
      </View>

      {/* Today Quick Stat */}
      <View style={[styles.todayCard, { backgroundColor: colors.primary + '15', borderColor: colors.primary + '30' }]}>
        <View style={styles.todayLeft}>
          <Text style={[styles.todayLabel, { color: colors.mutedForeground }]}>Today's Check-ins</Text>
          <Text style={[styles.todayValue, { color: colors.foreground }]}>{stats.todayCount}</Text>
        </View>
        <View style={[styles.todayIcon, { backgroundColor: colors.primary + '25' }]}>
          <MaterialCommunityIcons name="qrcode-scan" size={28} color={colors.primary} />
        </View>
      </View>

      {/* Stats Grid */}
      {isAdmin && (
        <>
          <SectionHeader title="Overview" />
          <View style={styles.statsRow}>
            <StatsCard
              label="Total Members"
              value={stats.total}
              color={colors.primary}
              icon={<Feather name="users" size={16} color={colors.primary} />}
            />
            <StatsCard
              label="Active"
              value={stats.active}
              color={colors.success}
              icon={<Feather name="check-circle" size={16} color={colors.success} />}
            />
          </View>
          <View style={[styles.statsRow, { marginTop: 8 }]}>
            <StatsCard
              label="Expiring Soon"
              value={stats.expiring7}
              sub="within 7 days"
              color={colors.warning}
              icon={<Feather name="clock" size={16} color={colors.warning} />}
            />
            <StatsCard
              label="Expired"
              value={stats.expired}
              color={colors.destructive}
              icon={<Feather name="x-circle" size={16} color={colors.destructive} />}
            />
          </View>
        </>
      )}

      {/* Alerts */}
      {alerts.length > 0 && isAdmin && (
        <View style={{ marginTop: 20 }}>
          <SectionHeader
            title="Renewal Alerts"
            actionLabel="View All"
            onAction={() => router.push('/(tabs)/members')}
          />
          {alerts.slice(0, 4).map(m => {
            const dl = daysLeft(m.subscriptionEnd);
            const urgent = dl <= 3;
            return (
              <Pressable
                key={m.id}
                onPress={() => router.push({ pathname: '/member/[id]', params: { id: m.id } })}
                style={[
                  styles.alertRow,
                  {
                    backgroundColor: urgent ? colors.destructive + '12' : colors.warning + '12',
                    borderColor: urgent ? colors.destructive + '30' : colors.warning + '30',
                  },
                ]}
              >
                <Feather name="alert-triangle" size={14} color={urgent ? colors.destructive : colors.warning} />
                <Text style={[styles.alertName, { color: colors.foreground }]}>{m.fullName}</Text>
                <Text style={[styles.alertDays, { color: urgent ? colors.destructive : colors.warning }]}>
                  {dl === 0 ? 'Today' : `${dl}d`}
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}

      {/* Quick Actions */}
      <View style={{ marginTop: 24 }}>
        <SectionHeader title="Quick Actions" />
        <View style={styles.actionsGrid}>
          {isAdmin && (
            <Pressable
              style={({ pressed }) => [styles.actionBtn, { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.7 : 1 }]}
              onPress={() => router.push('/member/add')}
            >
              <View style={[styles.actionIcon, { backgroundColor: colors.primary + '20' }]}>
                <Feather name="user-plus" size={20} color={colors.primary} />
              </View>
              <Text style={[styles.actionLabel, { color: colors.foreground }]}>Add Member</Text>
            </Pressable>
          )}
          <Pressable
            style={({ pressed }) => [styles.actionBtn, { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.7 : 1 }]}
            onPress={() => router.push('/(tabs)/challenges')}
          >
            <View style={[styles.actionIcon, { backgroundColor: colors.warning + '20' }]}>
              <Feather name="award" size={20} color={colors.warning} />
            </View>
            <Text style={[styles.actionLabel, { color: colors.foreground }]}>Challenges</Text>
          </Pressable>
          <Pressable
            style={({ pressed }) => [styles.actionBtn, { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.7 : 1 }]}
            onPress={() => router.push('/(tabs)/workouts')}
          >
            <View style={[styles.actionIcon, { backgroundColor: colors.success + '20' }]}>
              <Feather name="activity" size={20} color={colors.success} />
            </View>
            <Text style={[styles.actionLabel, { color: colors.foreground }]}>Workouts</Text>
          </Pressable>
          <Pressable
            style={({ pressed }) => [styles.actionBtn, { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.7 : 1 }]}
            onPress={() => router.push('/(tabs)/more')}
          >
            <View style={[styles.actionIcon, { backgroundColor: colors.accent + '20' }]}>
              <Feather name="bar-chart-2" size={20} color={colors.accent} />
            </View>
            <Text style={[styles.actionLabel, { color: colors.foreground }]}>Goals</Text>
          </Pressable>
        </View>
      </View>

      {/* Active Challenges */}
      {challenges.length > 0 && (
        <View style={{ marginTop: 24 }}>
          <SectionHeader
            title="Active Challenges"
            actionLabel="View All"
            onAction={() => router.push('/(tabs)/challenges')}
          />
          {challenges.slice(0, 2).map(c => {
            const top = [...c.participants].sort((a, b) => b.progress - a.progress)[0];
            const dl = Math.max(0, Math.ceil((new Date(c.endDate).getTime() - Date.now()) / 86400000));
            return (
              <Pressable
                key={c.id}
                onPress={() => router.push('/(tabs)/challenges')}
                style={[styles.challengeRow, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                <View style={[styles.cIcon, { backgroundColor: colors.primary + '20' }]}>
                  <Feather name="award" size={16} color={colors.primary} />
                </View>
                <View style={styles.cInfo}>
                  <Text style={[styles.cName, { color: colors.foreground }]} numberOfLines={1}>{c.name}</Text>
                  <Text style={[styles.cSub, { color: colors.mutedForeground }]}>
                    {c.participants.length} joined · {dl}d left
                  </Text>
                  {top && (
                    <Text style={[styles.cLeader, { color: colors.primary }]}>
                      Leader: {top.memberName}
                    </Text>
                  )}
                </View>
              </Pressable>
            );
          })}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { paddingHorizontal: 16 },
  topRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20 },
  greeting: { fontSize: 13, fontFamily: 'Inter_400Regular' },
  gymName: { fontSize: 26, fontFamily: 'Inter_700Bold' },
  syncRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 4 },
  syncDot: { width: 7, height: 7, borderRadius: 4 },
  syncText: { fontSize: 11, fontFamily: 'Inter_400Regular' },
  todayCard: { borderRadius: 16, borderWidth: 1, padding: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 },
  todayLeft: { gap: 4 },
  todayLabel: { fontSize: 13, fontFamily: 'Inter_400Regular' },
  todayValue: { fontSize: 40, fontFamily: 'Inter_700Bold', lineHeight: 44 },
  todayIcon: { width: 56, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  statsRow: { flexDirection: 'row', gap: 8 },
  alertRow: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 10, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 10, marginBottom: 6 },
  alertName: { flex: 1, fontSize: 13, fontFamily: 'Inter_500Medium' },
  alertDays: { fontSize: 12, fontFamily: 'Inter_700Bold' },
  actionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  actionBtn: { width: '48%', borderRadius: 14, borderWidth: 1, padding: 16, alignItems: 'center', gap: 10 },
  actionIcon: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  actionLabel: { fontSize: 13, fontFamily: 'Inter_600SemiBold', textAlign: 'center' },
  challengeRow: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 12, borderWidth: 1, padding: 12, marginBottom: 8 },
  cIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  cInfo: { flex: 1, gap: 2 },
  cName: { fontSize: 14, fontFamily: 'Inter_600SemiBold' },
  cSub: { fontSize: 11, fontFamily: 'Inter_400Regular' },
  cLeader: { fontSize: 11, fontFamily: 'Inter_500Medium' },
});
