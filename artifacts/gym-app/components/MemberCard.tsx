import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useColors } from '@/hooks/useColors';
import type { Member, MemberStatus } from '@/types';

function statusColor(status: MemberStatus, colors: ReturnType<typeof useColors>) {
  if (status === 'active') return colors.success;
  if (status === 'expired') return colors.destructive;
  return colors.warning;
}

function daysLeft(endDate: string): number {
  return Math.ceil((new Date(endDate).getTime() - Date.now()) / 86400000);
}

type Props = {
  member: Member;
  planName?: string;
};

export function MemberCard({ member, planName }: Props) {
  const colors = useColors();
  const sColor = statusColor(member.status, colors);
  const days = daysLeft(member.subscriptionEnd);
  const initials = member.fullName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.75 : 1 },
      ]}
      onPress={() => router.push({ pathname: '/member/[id]', params: { id: member.id } })}
    >
      <View style={[styles.avatar, { backgroundColor: colors.primary + '25' }]}>
        <Text style={[styles.initials, { color: colors.primary }]}>{initials}</Text>
      </View>
      <View style={styles.info}>
        <Text style={[styles.name, { color: colors.foreground }]} numberOfLines={1}>{member.fullName}</Text>
        <Text style={[styles.sub, { color: colors.mutedForeground }]}>{member.membershipId} · {planName ?? ''}</Text>
        {member.status === 'active' && days <= 7 && days >= 0 ? (
          <Text style={[styles.alert, { color: colors.warning }]}>Expires in {days}d</Text>
        ) : member.status === 'expired' ? (
          <Text style={[styles.alert, { color: colors.destructive }]}>Expired {Math.abs(days)}d ago</Text>
        ) : null}
      </View>
      <View style={styles.right}>
        <View style={[styles.badge, { backgroundColor: sColor + '20' }]}>
          <Text style={[styles.badgeText, { color: sColor }]}>{member.status}</Text>
        </View>
        <Feather name="chevron-right" size={16} color={colors.mutedForeground} style={{ marginTop: 6 }} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    gap: 12,
    marginBottom: 8,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  initials: {
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
  },
  info: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
  name: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
  },
  sub: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  alert: {
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
  },
  right: {
    alignItems: 'flex-end',
    gap: 0,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  badgeText: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    textTransform: 'capitalize',
  },
});
