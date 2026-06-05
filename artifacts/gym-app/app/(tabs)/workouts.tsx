import { Feather } from '@expo/vector-icons';
import React, { useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import { WorkoutCard } from '@/components/WorkoutCard';
import { EXERCISES } from '@/data/workouts';
import type { ExerciseCategory } from '@/types';

type CategoryOption = { key: ExerciseCategory | 'all'; label: string; icon: string };
const CATEGORIES: CategoryOption[] = [
  { key: 'all', label: 'All', icon: 'grid' },
  { key: 'chest', label: 'Chest', icon: 'target' },
  { key: 'back', label: 'Back', icon: 'shield' },
  { key: 'legs', label: 'Legs', icon: 'trending-up' },
  { key: 'shoulders', label: 'Shoulders', icon: 'sun' },
  { key: 'arms', label: 'Arms', icon: 'zap' },
  { key: 'abs', label: 'Abs', icon: 'layers' },
  { key: 'cardio', label: 'Cardio', icon: 'heart' },
  { key: 'full_body', label: 'Full Body', icon: 'user' },
];

type Difficulty = 'all' | 'beginner' | 'intermediate' | 'advanced';
const DIFFICULTIES: Difficulty[] = ['all', 'beginner', 'intermediate', 'advanced'];

export default function WorkoutsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [category, setCategory] = useState<ExerciseCategory | 'all'>('all');
  const [difficulty, setDifficulty] = useState<Difficulty>('all');
  const [expanded, setExpanded] = useState<string | null>(null);

  const filtered = EXERCISES.filter(e => {
    const catMatch = category === 'all' || e.category === category;
    const diffMatch = difficulty === 'all' || e.difficulty === difficulty;
    return catMatch && diffMatch;
  });

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[
        styles.header,
        { paddingTop: Platform.OS === 'web' ? insets.top + 67 : insets.top + 16, borderBottomColor: colors.border },
      ]}>
        <View>
          <Text style={[styles.title, { color: colors.foreground }]}>Workouts</Text>
          <Text style={[styles.sub, { color: colors.mutedForeground }]}>{filtered.length} exercises</Text>
        </View>
        <View style={[styles.countBadge, { backgroundColor: colors.primary + '20' }]}>
          <Feather name="activity" size={18} color={colors.primary} />
        </View>
      </View>

      {/* Category scroll */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoryScroll}
        style={{ maxHeight: 54 }}
      >
        {CATEGORIES.map(c => {
          const active = category === c.key;
          return (
            <Pressable
              key={c.key}
              onPress={() => setCategory(c.key)}
              style={[
                styles.categoryPill,
                { backgroundColor: active ? colors.primary : colors.muted, borderColor: active ? colors.primary : colors.border },
              ]}
            >
              <Feather name={c.icon as any} size={12} color={active ? '#FFF' : colors.mutedForeground} />
              <Text style={[styles.categoryText, { color: active ? '#FFF' : colors.mutedForeground }]}>{c.label}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Difficulty filter */}
      <View style={styles.diffRow}>
        {DIFFICULTIES.map(d => {
          const active = difficulty === d;
          return (
            <Pressable
              key={d}
              onPress={() => setDifficulty(d)}
              style={[styles.diffPill, { backgroundColor: active ? colors.secondary : 'transparent', borderColor: active ? colors.border : 'transparent' }]}
            >
              <Text style={[styles.diffText, { color: active ? colors.foreground : colors.mutedForeground }]}>
                {d.charAt(0).toUpperCase() + d.slice(1)}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Exercises */}
      <FlatList
        data={filtered}
        keyExtractor={e => e.id}
        renderItem={({ item }) => (
          <View>
            <WorkoutCard exercise={item} onPress={() => setExpanded(expanded === item.id ? null : item.id)} />
            {expanded === item.id && (
              <View style={[styles.expandedBox, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
                <Text style={[styles.expandedDesc, { color: colors.foreground }]}>{item.description}</Text>
                {item.tips.map((tip, i) => (
                  <View key={i} style={styles.tipRow}>
                    <Feather name="check" size={12} color={colors.success} />
                    <Text style={[styles.tipText, { color: colors.mutedForeground }]}>{tip}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        )}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: insets.bottom + (Platform.OS === 'web' ? 84 : 100) },
        ]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={() => (
          <View style={styles.empty}>
            <Feather name="activity" size={40} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No exercises found</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1 },
  title: { fontSize: 26, fontFamily: 'Inter_700Bold' },
  sub: { fontSize: 12, fontFamily: 'Inter_400Regular' },
  countBadge: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  categoryScroll: { paddingHorizontal: 16, gap: 8, paddingVertical: 10, alignItems: 'center' },
  categoryPill: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1 },
  categoryText: { fontSize: 12, fontFamily: 'Inter_600SemiBold' },
  diffRow: { flexDirection: 'row', gap: 4, paddingHorizontal: 16, paddingBottom: 8 },
  diffPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, borderWidth: 1 },
  diffText: { fontSize: 11, fontFamily: 'Inter_500Medium' },
  list: { paddingHorizontal: 16, paddingTop: 4 },
  expandedBox: { borderRadius: 10, borderWidth: 1, padding: 12, marginTop: -4, marginBottom: 10, gap: 8 },
  expandedDesc: { fontSize: 13, fontFamily: 'Inter_400Regular', lineHeight: 20 },
  tipRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 6 },
  tipText: { fontSize: 12, fontFamily: 'Inter_400Regular', flex: 1 },
  empty: { alignItems: 'center', justifyContent: 'center', paddingTop: 80, gap: 10 },
  emptyText: { fontSize: 14, fontFamily: 'Inter_400Regular' },
});
