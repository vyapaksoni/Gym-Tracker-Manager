import { Feather } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useColors } from '@/hooks/useColors';
import type { Challenge } from '@/types';

type Props = {
  challenge: Challenge;
  onPress?: () => void;
};

function daysLeft(endDate: string) {
  return Math.max(0, Math.ceil((new Date(endDate).getTime() - Date.now()) / 86400000));
}

export function ChallengeCard({ challenge, onPress }: Props) {
  const colors = useColors();
  const top = [...challenge.participants].sort((a, b) => b.progress - a.progress)[0];
  const dl = daysLeft(challenge.endDate);
  const pct = top ? Math.min(1, top.progress / challenge.target) : 0;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.75 : 1 },
      ]}
    >
      <View style={styles.header}>
        <View style={[styles.iconWrap, { backgroundColor: colors.primary + '20' }]}>
          <Feather name="award" size={18} color={colors.primary} />
        </View>
        <View style={styles.titleBlock}>
          <Text style={[styles.name, { color: colors.foreground }]} numberOfLines={1}>
            {challenge.name}
          </Text>
          <Text style={[styles.sub, { color: colors.mutedForeground }]}>
            {challenge.participants.length} participants · {dl}d left
          </Text>
        </View>
        <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
      </View>
      <View style={styles.progressRow}>
        <View style={[styles.track, { backgroundColor: colors.muted }]}>
          <View style={[styles.fill, { width: `${pct * 100}%` as `${number}%`, backgroundColor: colors.primary }]} />
        </View>
        <Text style={[styles.pct, { color: colors.primary }]}>{Math.round(pct * 100)}%</Text>
      </View>
      <View style={styles.footer}>
        <Feather name="gift" size={12} color={colors.mutedForeground} />
        <Text style={[styles.reward, { color: colors.mutedForeground }]}>{challenge.reward}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 10,
    marginBottom: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  titleBlock: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
  name: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  sub: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  track: {
    flex: 1,
    height: 5,
    borderRadius: 3,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 3,
  },
  pct: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    width: 32,
    textAlign: 'right',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  reward: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
  },
});
