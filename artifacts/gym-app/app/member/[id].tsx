import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp, useIsAdmin } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';
import type { MemberStatus } from '@/types';

const GOAL_LABELS: Record<string, string> = {
  weight_loss: 'Weight Loss', weight_gain: 'Weight Gain', muscle_gain: 'Muscle Gain',
  fat_loss: 'Fat Loss', strength: 'Strength', endurance: 'Endurance',
};

export default function MemberDetailScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isAdmin = useIsAdmin();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { members, plans, deleteMember, updateMemberStatus, getMemberAttendance, getMemberStreak } = useApp();

  const member = members.find(m => m.id === id);
  const plan = plans.find(p => p.id === member?.planId);
  const streak = getMemberStreak(id ?? '');
  const attendance = getMemberAttendance(id ?? '');

  const daysLeft = useMemo(() => {
    if (!member) return 0;
    return Math.ceil((new Date(member.subscriptionEnd).getTime() - Date.now()) / 86400000);
  }, [member]);

  if (!member) {
    return (
      <View style={[styles.notFound, { backgroundColor: colors.background }]}>
        <Text style={[styles.notFoundText, { color: colors.mutedForeground }]}>Member not found</Text>
        <Pressable onPress={() => router.back()}>
          <Text style={[styles.backLink, { color: colors.primary }]}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  const m = member;
  const statusColor = m.status === 'active' ? colors.success : m.status === 'expired' ? colors.destructive : colors.warning;
  const initials = m.fullName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  function handleDelete() {
    Alert.alert('Delete Member', `Are you sure you want to delete ${m.fullName}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive', onPress: () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          deleteMember(m.id);
          router.back();
        },
      },
    ]);
  }

  function handleStatusChange(status: MemberStatus) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    updateMemberStatus(m.id, status);
  }

  return (
    <ScrollView
      style={[styles.scroll, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 40 }]}
      showsVerticalScrollIndicator={false}
    >
      {/* Top bar */}
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} style={[styles.topBtn, { backgroundColor: colors.secondary }]}>
          <Feather name="arrow-left" size={18} color={colors.foreground} />
        </Pressable>
        {isAdmin && (
          <View style={styles.topActions}>
            <Pressable
              style={[styles.topBtn, { backgroundColor: colors.secondary }]}
              onPress={() => router.push({ pathname: '/member/add', params: { edit: member.id } })}
            >
              <Feather name="edit-2" size={16} color={colors.primary} />
            </Pressable>
            <Pressable style={[styles.topBtn, { backgroundColor: colors.destructive + '20' }]} onPress={handleDelete}>
              <Feather name="trash-2" size={16} color={colors.destructive} />
            </Pressable>
          </View>
        )}
      </View>

      {/* Profile */}
      <View style={[styles.profileCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={[styles.avatar, { backgroundColor: colors.primary + '25' }]}>
          <Text style={[styles.avatarText, { color: colors.primary }]}>{initials}</Text>
        </View>
        <Text style={[styles.memberName, { color: colors.foreground }]}>{member.fullName}</Text>
        <Text style={[styles.memberId, { color: colors.mutedForeground }]}>{member.membershipId}</Text>
        <View style={[styles.statusBadge, { backgroundColor: statusColor + '20' }]}>
          <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
          <Text style={[styles.statusText, { color: statusColor }]}>{member.status}</Text>
        </View>
      </View>

      {/* Subscription */}
      <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Subscription</Text>
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <View style={styles.infoRow}>
          <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>Plan</Text>
          <Text style={[styles.infoValue, { color: colors.foreground }]}>{plan?.name ?? 'N/A'}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>Started</Text>
          <Text style={[styles.infoValue, { color: colors.foreground }]}>{member.subscriptionStart}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>Expires</Text>
          <Text style={[styles.infoValue, { color: daysLeft <= 7 ? colors.warning : colors.foreground }]}>
            {member.subscriptionEnd} {daysLeft >= 0 ? `(${daysLeft}d left)` : '(expired)'}
          </Text>
        </View>
        {plan && (
          <View style={[styles.planBenefitsBox, { backgroundColor: colors.secondary }]}>
            {plan.benefits.map((b, i) => (
              <View key={i} style={styles.benefitRow}>
                <Feather name="check" size={12} color={colors.success} />
                <Text style={[styles.benefitText, { color: colors.mutedForeground }]}>{b}</Text>
              </View>
            ))}
          </View>
        )}
        {isAdmin && (
          <View style={styles.statusBtns}>
            {(['active', 'suspended', 'expired'] as MemberStatus[]).map(s => (
              <Pressable
                key={s}
                onPress={() => handleStatusChange(s)}
                style={[
                  styles.statusBtn,
                  {
                    backgroundColor: member.status === s ? statusColor + '20' : colors.secondary,
                    borderColor: member.status === s ? statusColor : colors.border,
                  },
                ]}
              >
                <Text style={[styles.statusBtnText, { color: member.status === s ? statusColor : colors.mutedForeground }]}>
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </Text>
              </Pressable>
            ))}
          </View>
        )}
      </View>

      {/* Personal Info */}
      <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Personal Info</Text>
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        {[
          { label: 'Phone', value: member.phone },
          { label: 'Email', value: member.email || 'N/A' },
          { label: 'Age', value: `${member.age} years` },
          { label: 'Gender', value: member.gender },
          { label: 'Height', value: `${member.height} cm` },
          { label: 'Weight', value: `${member.weight} kg` },
          { label: 'Emergency', value: member.emergencyContact || 'N/A' },
          { label: 'Joined', value: member.joinDate },
        ].map(row => (
          <View key={row.label} style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>{row.label}</Text>
            <Text style={[styles.infoValue, { color: colors.foreground }]}>{row.value}</Text>
          </View>
        ))}
        {member.medicalNotes ? (
          <View style={[styles.medNotes, { backgroundColor: colors.warning + '12', borderColor: colors.warning + '30' }]}>
            <Feather name="alert-circle" size={13} color={colors.warning} />
            <Text style={[styles.medText, { color: colors.warning }]}>{member.medicalNotes}</Text>
          </View>
        ) : null}
      </View>

      {/* Attendance */}
      <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Attendance</Text>
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <View style={styles.attendanceStats}>
          <View style={styles.attendanceStat}>
            <Text style={[styles.statNum, { color: colors.primary }]}>{streak}</Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Day Streak</Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
          <View style={styles.attendanceStat}>
            <Text style={[styles.statNum, { color: colors.primary }]}>{attendance.length}</Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Total Visits</Text>
          </View>
          <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
          <View style={styles.attendanceStat}>
            <Text style={[styles.statNum, { color: colors.primary }]}>
              {attendance.filter(a => a.date.startsWith(new Date().toISOString().slice(0, 7))).length}
            </Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>This Month</Text>
          </View>
        </View>
      </View>

      {/* Goals */}
      {member.goals.length > 0 && (
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Fitness Goals</Text>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          {member.goals.map(goal => {
            const pct = Math.min(1, goal.currentValue / goal.targetValue);
            return (
              <View key={goal.id} style={[styles.goalItem, { backgroundColor: colors.secondary }]}>
                <View style={styles.goalHeader}>
                  <Text style={[styles.goalLabel, { color: colors.foreground }]}>{GOAL_LABELS[goal.type] ?? goal.type}</Text>
                  <Text style={[styles.goalPct, { color: colors.primary }]}>{Math.round(pct * 100)}%</Text>
                </View>
                <View style={[styles.goalTrack, { backgroundColor: colors.muted }]}>
                  <View style={[styles.goalFill, { width: `${pct * 100}%` as `${number}%`, backgroundColor: colors.primary }]} />
                </View>
                <Text style={[styles.goalDetail, { color: colors.mutedForeground }]}>
                  {goal.currentValue} → {goal.targetValue} {goal.unit}
                </Text>
              </View>
            );
          })}
        </View>
      )}

      {/* Measurements */}
      {member.measurements.length > 0 && (
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Latest Measurements</Text>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          {[member.measurements[member.measurements.length - 1]].map(m => (
            <View key={m.id} style={styles.measureGrid}>
              {[
                { label: 'Weight', value: `${m.weight}kg` },
                { label: 'Chest', value: m.chest ? `${m.chest}cm` : '-' },
                { label: 'Waist', value: m.waist ? `${m.waist}cm` : '-' },
                { label: 'Arms', value: m.arms ? `${m.arms}cm` : '-' },
                { label: 'Thighs', value: m.thighs ? `${m.thighs}cm` : '-' },
                { label: 'Body Fat', value: m.bodyFat ? `${m.bodyFat}%` : '-' },
              ].map(x => (
                <View key={x.label} style={[styles.measureItem, { backgroundColor: colors.secondary }]}>
                  <Text style={[styles.measureValue, { color: colors.primary }]}>{x.value}</Text>
                  <Text style={[styles.measureLabel, { color: colors.mutedForeground }]}>{x.label}</Text>
                </View>
              ))}
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { paddingHorizontal: 16 },
  notFound: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  notFoundText: { fontSize: 16, fontFamily: 'Inter_400Regular' },
  backLink: { fontSize: 15, fontFamily: 'Inter_600SemiBold' },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  topBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  topActions: { flexDirection: 'row', gap: 8 },
  profileCard: { borderRadius: 16, borderWidth: 1, padding: 20, alignItems: 'center', gap: 8, marginBottom: 12 },
  avatar: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 26, fontFamily: 'Inter_700Bold' },
  memberName: { fontSize: 20, fontFamily: 'Inter_700Bold' },
  memberId: { fontSize: 13, fontFamily: 'Inter_400Regular' },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20 },
  statusDot: { width: 7, height: 7, borderRadius: 4 },
  statusText: { fontSize: 13, fontFamily: 'Inter_600SemiBold', textTransform: 'capitalize' },
  section: { borderRadius: 14, borderWidth: 1, padding: 14, gap: 10, marginBottom: 12 },
  sectionTitle: { fontSize: 14, fontFamily: 'Inter_700Bold' },
  divider: { height: 1 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  infoLabel: { fontSize: 13, fontFamily: 'Inter_400Regular' },
  infoValue: { fontSize: 13, fontFamily: 'Inter_500Medium', textAlign: 'right', flex: 1, marginLeft: 16 },
  planBenefitsBox: { borderRadius: 10, padding: 10, gap: 5 },
  benefitRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  benefitText: { fontSize: 12, fontFamily: 'Inter_400Regular' },
  statusBtns: { flexDirection: 'row', gap: 8 },
  statusBtn: { flex: 1, paddingVertical: 8, borderRadius: 10, borderWidth: 1, alignItems: 'center' },
  statusBtnText: { fontSize: 12, fontFamily: 'Inter_600SemiBold', textTransform: 'capitalize' },
  medNotes: { flexDirection: 'row', alignItems: 'flex-start', gap: 6, borderRadius: 8, borderWidth: 1, padding: 10 },
  medText: { fontSize: 12, fontFamily: 'Inter_400Regular', flex: 1, lineHeight: 18 },
  attendanceStats: { flexDirection: 'row', alignItems: 'center' },
  attendanceStat: { flex: 1, alignItems: 'center', gap: 2 },
  statNum: { fontSize: 28, fontFamily: 'Inter_700Bold' },
  statLabel: { fontSize: 11, fontFamily: 'Inter_400Regular', textAlign: 'center' },
  statDivider: { width: 1, height: 40 },
  goalItem: { borderRadius: 10, padding: 12, gap: 8, marginBottom: 4 },
  goalHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  goalLabel: { fontSize: 13, fontFamily: 'Inter_600SemiBold' },
  goalPct: { fontSize: 13, fontFamily: 'Inter_700Bold' },
  goalTrack: { height: 5, borderRadius: 3, overflow: 'hidden' },
  goalFill: { height: '100%', borderRadius: 3 },
  goalDetail: { fontSize: 11, fontFamily: 'Inter_400Regular' },
  measureGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  measureItem: { borderRadius: 10, padding: 10, alignItems: 'center', width: '30%' },
  measureValue: { fontSize: 14, fontFamily: 'Inter_700Bold' },
  measureLabel: { fontSize: 10, fontFamily: 'Inter_400Regular' },
});
