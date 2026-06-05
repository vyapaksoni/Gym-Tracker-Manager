import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useColors } from '@/hooks/useColors';
import type { Exercise } from '@/types';

const DIFFICULTY_COLOR: Record<string, string> = {
  beginner: '#22C55E',
  intermediate: '#F59E0B',
  advanced: '#EF4444',
};

const MUSCLE_ICONS: Record<string, string> = {
  chest: 'C',
  back: 'B',
  legs: 'L',
  shoulders: 'S',
  arms: 'A',
  abs: 'AB',
  cardio: 'CR',
  full_body: 'FB',
};

type Props = {
  exercise: Exercise;
  onPress?: () => void;
};

export function WorkoutCard({ exercise, onPress }: Props) {
  const colors = useColors();
  const diffColor = DIFFICULTY_COLOR[exercise.difficulty] ?? colors.primary;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.75 : 1 },
      ]}
    >
      <View style={[styles.iconBox, { backgroundColor: colors.primary + '20' }]}>
        <Text style={[styles.iconText, { color: colors.primary }]}>
          {MUSCLE_ICONS[exercise.category] ?? 'EX'}
        </Text>
      </View>
      <View style={styles.info}>
        <Text style={[styles.name, { color: colors.foreground }]}>{exercise.name}</Text>
        <Text style={[styles.detail, { color: colors.mutedForeground }]}>
          {exercise.muscleGroup} · {exercise.sets} sets × {exercise.reps}
        </Text>
        <Text style={[styles.tips, { color: colors.mutedForeground }]} numberOfLines={1}>
          {exercise.tips[0] ?? ''}
        </Text>
      </View>
      <View style={[styles.badge, { backgroundColor: diffColor + '20' }]}>
        <Text style={[styles.badgeText, { color: diffColor }]}>{exercise.difficulty}</Text>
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
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  iconText: {
    fontSize: 12,
    fontFamily: 'Inter_700Bold',
  },
  info: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
  name: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  detail: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  tips: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    fontStyle: 'italic',
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    flexShrink: 0,
  },
  badgeText: {
    fontSize: 10,
    fontFamily: 'Inter_600SemiBold',
    textTransform: 'capitalize',
  },
});
