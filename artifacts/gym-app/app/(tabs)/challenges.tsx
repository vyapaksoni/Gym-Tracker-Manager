import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React, { useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Platform,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';
import { ChallengeCard } from '@/components/ChallengeCard';
import { SectionHeader } from '@/components/SectionHeader';
import type { Challenge } from '@/types';

type Tab = 'challenges' | 'leaderboard';

function daysLeft(endDate: string) {
  return Math.max(0, Math.ceil((new Date(endDate).getTime() - Date.now()) / 86400000));
}

function LeaderboardView({ challenge }: { challenge: Challenge }) {
  const colors = useColors();
  const sorted = [...challenge.participants].sort((a, b) => b.progress - a.progress);
  const rankColors = [colors.warning, colors.mutedForeground, '#CD7F32'];

  return (
    <View style={[styles.lbCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <Text style={[styles.lbTitle, { color: colors.foreground }]}>{challenge.name}</Text>
      <View style={[styles.lbDivider, { backgroundColor: colors.border }]} />
      {sorted.map((p, i) => {
        const pct = Math.min(1, p.progress / challenge.target);
        const rankColor = rankColors[i] ?? colors.mutedForeground;
        return (
          <View key={p.memberId} style={styles.lbRow}>
            <Text style={[styles.rank, { color: i < 3 ? rankColor : colors.mutedForeground }]}>
              #{i + 1}
            </Text>
            <View style={[styles.lbAvatar, { backgroundColor: i < 3 ? rankColor + '25' : colors.muted }]}>
              <Text style={[styles.lbInitials, { color: i < 3 ? rankColor : colors.mutedForeground }]}>
                {p.memberName.split(' ').map(n => n[0]).join('').slice(0, 2)}
              </Text>
            </View>
            <View style={styles.lbInfo}>
              <Text style={[styles.lbName, { color: colors.foreground }]} numberOfLines={1}>{p.memberName}</Text>
              <View style={styles.lbProgressRow}>
                <View style={[styles.lbTrack, { backgroundColor: colors.muted }]}>
                  <View style={[styles.lbFill, { width: `${pct * 100}%` as `${number}%`, backgroundColor: i < 3 ? rankColor : colors.primary }]} />
                </View>
                <Text style={[styles.lbScore, { color: colors.mutedForeground }]}>
                  {p.progress}/{challenge.target} {challenge.unit}
                </Text>
              </View>
            </View>
          </View>
        );
      })}
      {sorted.length === 0 && (
        <Text style={[styles.noParticipants, { color: colors.mutedForeground }]}>No participants yet</Text>
      )}
    </View>
  );
}

export default function ChallengesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { challenges, currentMemberId, members, joinChallenge } = useApp();
  const [activeTab, setActiveTab] = useState<Tab>('challenges');
  const [selectedChallenge, setSelectedChallenge] = useState<string>(challenges[0]?.id ?? '');

  const currentMember = members.find(m => m.id === currentMemberId);
  const selected = challenges.find(c => c.id === selectedChallenge);

  function handleJoin(challengeId: string) {
    if (!currentMember) return;
    const challenge = challenges.find(c => c.id === challengeId);
    if (!challenge) return;
    const alreadyJoined = challenge.participants.some(p => p.memberId === currentMemberId);
    if (alreadyJoined) {
      Alert.alert('Already Joined', 'You have already joined this challenge.');
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    joinChallenge(challengeId, currentMemberId, currentMember.fullName);
    Alert.alert('Joined!', `You joined ${challenge.name}`);
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[
        styles.header,
        { paddingTop: Platform.OS === 'web' ? insets.top + 67 : insets.top + 16, borderBottomColor: colors.border },
      ]}>
        <View>
          <Text style={[styles.title, { color: colors.foreground }]}>Challenges</Text>
          <Text style={[styles.sub, { color: colors.mutedForeground }]}>{challenges.length} active</Text>
        </View>
        <View style={[styles.headerIcon, { backgroundColor: colors.warning + '20' }]}>
          <Feather name="award" size={20} color={colors.warning} />
        </View>
      </View>

      {/* Tabs */}
      <View style={[styles.tabRow, { borderBottomColor: colors.border }]}>
        {(['challenges', 'leaderboard'] as Tab[]).map(t => (
          <Pressable
            key={t}
            onPress={() => setActiveTab(t)}
            style={[styles.tab, activeTab === t && { borderBottomColor: colors.primary, borderBottomWidth: 2 }]}
          >
            <Text style={[styles.tabText, { color: activeTab === t ? colors.primary : colors.mutedForeground }]}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </Text>
          </Pressable>
        ))}
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + (Platform.OS === 'web' ? 84 : 100) },
        ]}
      >
        {activeTab === 'challenges' && (
          <>
            {challenges.length === 0 ? (
              <View style={styles.empty}>
                <Feather name="award" size={40} color={colors.mutedForeground} />
                <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No active challenges</Text>
              </View>
            ) : (
              challenges.map(c => {
                const joined = c.participants.some(p => p.memberId === currentMemberId);
                const dl = daysLeft(c.endDate);
                return (
                  <View key={c.id} style={{ marginBottom: 4 }}>
                    <ChallengeCard challenge={c} onPress={() => setSelectedChallenge(c.id)} />
                    <View style={[styles.challengeDetails, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
                      <Text style={[styles.detailDesc, { color: colors.mutedForeground }]}>{c.description}</Text>
                      <View style={styles.detailRow}>
                        <Feather name="target" size={12} color={colors.mutedForeground} />
                        <Text style={[styles.detailText, { color: colors.mutedForeground }]}>
                          Target: {c.target} {c.unit}
                        </Text>
                        <Feather name="clock" size={12} color={colors.mutedForeground} />
                        <Text style={[styles.detailText, { color: colors.mutedForeground }]}>{dl}d remaining</Text>
                      </View>
                      {!joined ? (
                        <Pressable
                          onPress={() => handleJoin(c.id)}
                          style={[styles.joinBtn, { backgroundColor: colors.primary }]}
                        >
                          <Text style={styles.joinBtnText}>Join Challenge</Text>
                        </Pressable>
                      ) : (
                        <View style={[styles.joinedBadge, { backgroundColor: colors.success + '20' }]}>
                          <Feather name="check" size={12} color={colors.success} />
                          <Text style={[styles.joinedText, { color: colors.success }]}>Joined</Text>
                        </View>
                      )}
                    </View>
                  </View>
                );
              })
            )}
          </>
        )}

        {activeTab === 'leaderboard' && (
          <>
            <SectionHeader title="Challenge Selector" />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
              <View style={styles.challengeSelect}>
                {challenges.map(c => (
                  <Pressable
                    key={c.id}
                    onPress={() => setSelectedChallenge(c.id)}
                    style={[
                      styles.selectPill,
                      {
                        backgroundColor: selectedChallenge === c.id ? colors.primary : colors.muted,
                        borderColor: selectedChallenge === c.id ? colors.primary : colors.border,
                      },
                    ]}
                  >
                    <Text style={[styles.selectText, { color: selectedChallenge === c.id ? '#FFF' : colors.mutedForeground }]}
                      numberOfLines={1}
                    >
                      {c.name}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </ScrollView>
            {selected && <LeaderboardView challenge={selected} />}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1 },
  title: { fontSize: 26, fontFamily: 'Inter_700Bold' },
  sub: { fontSize: 12, fontFamily: 'Inter_400Regular' },
  headerIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  tabRow: { flexDirection: 'row', borderBottomWidth: 1 },
  tab: { flex: 1, paddingVertical: 12, alignItems: 'center' },
  tabText: { fontSize: 14, fontFamily: 'Inter_600SemiBold' },
  content: { padding: 16 },
  challengeDetails: { borderRadius: 10, borderWidth: 1, padding: 12, marginTop: -6, marginBottom: 14, gap: 8 },
  detailDesc: { fontSize: 12, fontFamily: 'Inter_400Regular', lineHeight: 18 },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  detailText: { fontSize: 11, fontFamily: 'Inter_400Regular' },
  joinBtn: { paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  joinBtnText: { fontSize: 14, fontFamily: 'Inter_600SemiBold', color: '#FFFFFF' },
  joinedBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 8, paddingHorizontal: 12, borderRadius: 10, alignSelf: 'flex-start' },
  joinedText: { fontSize: 13, fontFamily: 'Inter_600SemiBold' },
  challengeSelect: { flexDirection: 'row', gap: 8 },
  selectPill: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, borderWidth: 1, maxWidth: 180 },
  selectText: { fontSize: 12, fontFamily: 'Inter_600SemiBold' },
  empty: { alignItems: 'center', paddingTop: 80, gap: 10 },
  emptyText: { fontSize: 14, fontFamily: 'Inter_400Regular' },
  lbCard: { borderRadius: 14, borderWidth: 1, padding: 14, gap: 10 },
  lbTitle: { fontSize: 15, fontFamily: 'Inter_700Bold' },
  lbDivider: { height: 1 },
  lbRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  rank: { fontSize: 14, fontFamily: 'Inter_700Bold', width: 28 },
  lbAvatar: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  lbInitials: { fontSize: 13, fontFamily: 'Inter_700Bold' },
  lbInfo: { flex: 1, gap: 4 },
  lbName: { fontSize: 13, fontFamily: 'Inter_500Medium' },
  lbProgressRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  lbTrack: { flex: 1, height: 4, borderRadius: 2, overflow: 'hidden' },
  lbFill: { height: '100%', borderRadius: 2 },
  lbScore: { fontSize: 10, fontFamily: 'Inter_400Regular', width: 80, textAlign: 'right' },
  noParticipants: { fontSize: 13, fontFamily: 'Inter_400Regular', textAlign: 'center', paddingVertical: 10 },
});
