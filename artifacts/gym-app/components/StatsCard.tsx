import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useColors } from '@/hooks/useColors';

type Props = {
  label: string;
  value: string | number;
  sub?: string;
  color?: string;
  icon: React.ReactNode;
};

export function StatsCard({ label, value, sub, color, icon }: Props) {
  const colors = useColors();
  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={[styles.iconWrap, { backgroundColor: (color ?? colors.primary) + '20' }]}>
        {icon}
      </View>
      <Text style={[styles.value, { color: color ?? colors.primary }]}>{value}</Text>
      <Text style={[styles.label, { color: colors.mutedForeground }]}>{label}</Text>
      {sub ? <Text style={[styles.sub, { color: colors.mutedForeground }]}>{sub}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    alignItems: 'flex-start',
    gap: 4,
    minWidth: 0,
  },
  iconWrap: {
    borderRadius: 8,
    padding: 6,
    marginBottom: 4,
  },
  value: {
    fontSize: 22,
    fontFamily: 'Inter_700Bold',
    lineHeight: 26,
  },
  label: {
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
    lineHeight: 14,
  },
  sub: {
    fontSize: 10,
    fontFamily: 'Inter_400Regular',
  },
});
