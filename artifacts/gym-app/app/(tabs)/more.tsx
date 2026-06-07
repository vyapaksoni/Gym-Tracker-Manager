import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp, useIsAdmin } from '@/context/AppContext';
import { useAuth, AUTH_ENABLED } from '@/context/AuthContext';
import { useColors } from '@/hooks/useColors';
import { SectionHeader } from '@/components/SectionHeader';
import { AdminPinModal } from '@/components/AdminPinModal';

const GOAL_LABELS: Record<string, string> = {
  weight_loss: 'Weight Loss',
  weight_gain: 'Weight Gain',
  muscle_gain: 'Muscle Gain',
  fat_loss: 'Fat Loss',
  strength: 'Strength Building',
  endurance: 'Endurance',
};

export default function MoreScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { members, currentMemberId, logNutrition, nutritionLogs, getMemberAttendance, getMemberStreak, checkIn, verifyAdminPin, setRole } = useApp();
  const isAdmin = useIsAdmin();
  const { user, signOut } = useAuth();
  const router = useRouter();
  const [pinModalVisible, setPinModalVisible] = useState(false);
  const [nutritionMode, setNutritionMode] = useState(false);
  const [cal, setCal] = useState('');
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [fats, setFats] = useState('');
  const [water, setWater] = useState('');

  const member = members.find(m => m.id === currentMemberId);
  const streak = getMemberStreak(currentMemberId);
  const todayStr = new Date().toISOString().split('T')[0];
  const attendance = getMemberAttendance(currentMemberId);
  const checkedInToday = attendance.some(a => a.date === todayStr);
  const todayNutrition = nutritionLogs.find(l => l.memberId === currentMemberId && l.date === todayStr);

  function handleCheckIn() {
    if (checkedInToday) {
      Alert.alert('Already Checked In', 'You have already checked in today.');
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    checkIn(currentMemberId);
    Alert.alert('Checked In!', 'Your attendance has been recorded.');
  }

  function handleLogNutrition() {
    if (!cal && !protein) return;
    logNutrition({
      id: `${currentMemberId}_${todayStr}`,
      memberId: currentMemberId,
      date: todayStr,
      calories: Number(cal) || 0,
      protein: Number(protein) || 0,
      carbs: Number(carbs) || 0,
      fats: Number(fats) || 0,
      water: Number(water) || 0,
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setNutritionMode(false);
    setCal(''); setProtein(''); setCarbs(''); setFats(''); setWater('');
    Alert.alert('Logged!', "Today's nutrition has been saved.");
  }

  return (
    <ScrollView
      style={[styles.scroll, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingTop: Platform.OS === 'web' ? insets.top + 67 : 16, paddingBottom: insets.bottom + 100 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.pageTitle, { color: colors.foreground }]}>More</Text>

      {/* Profile Card */}
      {AUTH_ENABLED && user ? (
        <Pressable
          onPress={() => router.push('/profile' as never)}
          style={[styles.profileCard, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
          <View style={[styles.profileAvatar, { backgroundColor: colors.primary + '20' }]}>
            <Text style={[styles.profileAvatarText, { color: colors.primary }]}>
              {user.fullName.charAt(0).toUpperCase()}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.profileName, { color: colors.foreground }]} numberOfLines={1}>{user.fullName}</Text>
            <Text style={[styles.profileEmail, { color: colors.mutedForeground }]} numberOfLines={1}>{user.email}</Text>
          </View>
          <View style={[styles.profileBadge, { backgroundColor: colors.primary + '15' }]}>
            <Text style={[styles.profileBadgeText, { color: colors.primary }]}>Profile</Text>
            <Feather name="chevron-right" size={13} color={colors.primary} />
          </View>
        </Pressable>
      ) : null}

      {/* Attendance */}
      <View style={{ marginTop: 4, marginBottom: 24 }}>
        <SectionHeader title="Attendance" />
        <View style={[styles.attendanceCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.streakRow}>
            <View>
              <Text style={[styles.streakNum, { color: colors.primary }]}>{streak}</Text>
              <Text style={[styles.streakLabel, { color: colors.mutedForeground }]}>Day Streak</Text>
            </View>
            <View style={styles.streakRight}>
              <Pressable
                onPress={handleCheckIn}
                style={[
                  styles.checkInBtn,
                  { backgroundColor: checkedInToday ? colors.success + '20' : colors.primary },
                ]}
              >
                <Feather name={checkedInToday ? 'check' : 'log-in'} size={16} color={checkedInToday ? colors.success : '#FFF'} />
                <Text style={[styles.checkInText, { color: checkedInToday ? colors.success : '#FFF' }]}>
                  {checkedInToday ? 'Checked In' : 'Check In'}
                </Text>
              </Pressable>
              <Text style={[styles.totalVisits, { color: colors.mutedForeground }]}>
                {attendance.length} total visits
              </Text>
            </View>
          </View>
          {streak >= 7 && (
            <View style={[styles.streakBadge, { backgroundColor: colors.warning + '20' }]}>
              <Feather name="star" size={12} color={colors.warning} />
              <Text style={[styles.streakBadgeText, { color: colors.warning }]}>
                {streak >= 100 ? '100 Day Streak!' : streak >= 30 ? '30 Day Streak!' : '7 Day Streak!'}
              </Text>
            </View>
          )}
        </View>
      </View>

      {/* Goals */}
      {member && member.goals.length > 0 && (
        <View style={{ marginBottom: 24 }}>
          <SectionHeader title="My Goals" />
          {member.goals.map(goal => {
            const pct = goal.type === 'weight_loss' || goal.type === 'fat_loss'
              ? Math.max(0, Math.min(1, (goal.currentValue - goal.targetValue) / (goal.currentValue - goal.targetValue + 0.001)))
              : Math.min(1, goal.currentValue / goal.targetValue);
            const safeProgress = isNaN(pct) ? 0 : pct;
            return (
              <View key={goal.id} style={[styles.goalCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={styles.goalHeader}>
                  <Text style={[styles.goalType, { color: colors.foreground }]}>{GOAL_LABELS[goal.type] ?? goal.type}</Text>
                  <Text style={[styles.goalPct, { color: colors.primary }]}>{Math.round(safeProgress * 100)}%</Text>
                </View>
                <View style={[styles.goalTrack, { backgroundColor: colors.muted }]}>
                  <View style={[styles.goalFill, { width: `${safeProgress * 100}%` as `${number}%`, backgroundColor: colors.primary }]} />
                </View>
                <Text style={[styles.goalValues, { color: colors.mutedForeground }]}>
                  Current: {goal.currentValue} {goal.unit} → Target: {goal.targetValue} {goal.unit}
                </Text>
              </View>
            );
          })}
        </View>
      )}

      {/* Measurements */}
      {member && member.measurements.length > 0 && (
        <View style={{ marginBottom: 24 }}>
          <SectionHeader title="Latest Measurements" />
          {[member.measurements[member.measurements.length - 1]].map(m => (
            <View key={m.id} style={[styles.measureCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.measureGrid}>
                {[
                  { label: 'Weight', value: m.weight, unit: 'kg' },
                  { label: 'Chest', value: m.chest, unit: 'cm' },
                  { label: 'Waist', value: m.waist, unit: 'cm' },
                  { label: 'Arms', value: m.arms, unit: 'cm' },
                  { label: 'Thighs', value: m.thighs, unit: 'cm' },
                  { label: 'Body Fat', value: m.bodyFat, unit: '%' },
                ].filter(x => x.value !== undefined).map(x => (
                  <View key={x.label} style={[styles.measureItem, { backgroundColor: colors.secondary }]}>
                    <Text style={[styles.measureValue, { color: colors.primary }]}>{x.value}{x.unit}</Text>
                    <Text style={[styles.measureLabel, { color: colors.mutedForeground }]}>{x.label}</Text>
                  </View>
                ))}
              </View>
              <Text style={[styles.measureDate, { color: colors.mutedForeground }]}>Recorded: {m.date}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Nutrition */}
      <View style={{ marginBottom: 24 }}>
        <SectionHeader title="Nutrition Today" />
        {todayNutrition ? (
          <View style={[styles.nutritionCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.nutritionGrid}>
              {[
                { label: 'Calories', value: todayNutrition.calories, unit: 'kcal', color: colors.primary },
                { label: 'Protein', value: todayNutrition.protein, unit: 'g', color: colors.success },
                { label: 'Carbs', value: todayNutrition.carbs, unit: 'g', color: colors.warning },
                { label: 'Fats', value: todayNutrition.fats, unit: 'g', color: colors.destructive },
              ].map(n => (
                <View key={n.label} style={[styles.nutritionItem, { backgroundColor: n.color + '15' }]}>
                  <Text style={[styles.nutritionValue, { color: n.color }]}>{n.value}</Text>
                  <Text style={[styles.nutritionLabel, { color: colors.mutedForeground }]}>{n.unit}</Text>
                  <Text style={[styles.nutritionType, { color: colors.mutedForeground }]}>{n.label}</Text>
                </View>
              ))}
            </View>
            {todayNutrition.water > 0 && (
              <View style={styles.waterRow}>
                <Feather name="droplet" size={14} color={colors.primary} />
                <Text style={[styles.waterText, { color: colors.mutedForeground }]}>{todayNutrition.water}L water</Text>
              </View>
            )}
            <Pressable onPress={() => setNutritionMode(true)} style={[styles.editBtn, { borderColor: colors.border }]}>
              <Feather name="edit-2" size={13} color={colors.primary} />
              <Text style={[styles.editBtnText, { color: colors.primary }]}>Edit</Text>
            </Pressable>
          </View>
        ) : (
          <Pressable
            onPress={() => setNutritionMode(true)}
            style={[styles.nutritionEmpty, { backgroundColor: colors.card, borderColor: colors.border, borderStyle: 'dashed' }]}
          >
            <Feather name="plus-circle" size={24} color={colors.primary} />
            <Text style={[styles.nutritionEmptyText, { color: colors.primary }]}>Log Today's Nutrition</Text>
          </Pressable>
        )}

        {nutritionMode && (
          <View style={[styles.nutritionForm, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.formTitle, { color: colors.foreground }]}>Log Nutrition</Text>
            {[
              { placeholder: 'Calories (kcal)', value: cal, setter: setCal },
              { placeholder: 'Protein (g)', value: protein, setter: setProtein },
              { placeholder: 'Carbs (g)', value: carbs, setter: setCarbs },
              { placeholder: 'Fats (g)', value: fats, setter: setFats },
              { placeholder: 'Water (L)', value: water, setter: setWater },
            ].map(f => (
              <TextInput
                key={f.placeholder}
                style={[styles.formInput, { backgroundColor: colors.input, borderColor: colors.border, color: colors.foreground }]}
                placeholder={f.placeholder}
                placeholderTextColor={colors.mutedForeground}
                value={f.value}
                onChangeText={f.setter}
                keyboardType="numeric"
              />
            ))}
            <View style={styles.formBtns}>
              <Pressable onPress={() => setNutritionMode(false)} style={[styles.cancelBtn, { borderColor: colors.border }]}>
                <Text style={[styles.cancelText, { color: colors.mutedForeground }]}>Cancel</Text>
              </Pressable>
              <Pressable onPress={handleLogNutrition} style={[styles.saveBtn, { backgroundColor: colors.primary }]}>
                <Text style={styles.saveText}>Save</Text>
              </Pressable>
            </View>
          </View>
        )}
      </View>

      {/* Admin Section */}
      <View style={{ marginBottom: 32 }}>
        <SectionHeader title="Admin" />
        {isAdmin ? (
          <View style={[styles.adminCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.adminRow}>
              <View style={[styles.adminIconWrap, { backgroundColor: colors.primary + '20' }]}>
                <Feather name="shield" size={18} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.adminTitle, { color: colors.foreground }]}>Admin Mode Active</Text>
                <Text style={[styles.adminSub, { color: colors.mutedForeground }]}>You have full access to manage the gym</Text>
              </View>
            </View>
            <Pressable
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                setRole('member');
              }}
              style={[styles.logoutBtn, { borderColor: colors.destructive + '60' }]}
            >
              <Feather name="log-out" size={14} color={colors.destructive} />
              <Text style={[styles.logoutText, { color: colors.destructive }]}>Exit Admin Mode</Text>
            </Pressable>
          </View>
        ) : (
          <Pressable
            onPress={() => setPinModalVisible(true)}
            style={[styles.adminCard, { backgroundColor: colors.card, borderColor: colors.border }]}
          >
            <View style={styles.adminRow}>
              <View style={[styles.adminIconWrap, { backgroundColor: colors.muted }]}>
                <Feather name="lock" size={18} color={colors.mutedForeground} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.adminTitle, { color: colors.foreground }]}>Admin Login</Text>
                <Text style={[styles.adminSub, { color: colors.mutedForeground }]}>Enter PIN to access admin features</Text>
              </View>
              <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
            </View>
          </Pressable>
        )}
      </View>

      {/* Account / Sign Out */}
      {AUTH_ENABLED && user ? (
        <View style={{ marginBottom: 32 }}>
          <SectionHeader title="Account" />
          <Pressable
            onPress={() => {
              Alert.alert(
                'Sign Out',
                'Are you sure you want to sign out?',
                [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Sign Out',
                    style: 'destructive',
                    onPress: async () => { await signOut(); },
                  },
                ],
              );
            }}
            style={[styles.signOutCard, { backgroundColor: '#FF44440C', borderColor: '#FF444430' }]}
          >
            <Feather name="log-out" size={16} color="#FF4444" />
            <Text style={styles.signOutCardText}>Sign Out</Text>
          </Pressable>
        </View>
      ) : null}

      <AdminPinModal
        visible={pinModalVisible}
        onDismiss={() => setPinModalVisible(false)}
        onSuccess={() => {
          setPinModalVisible(false);
          setRole('admin');
        }}
        verifyPin={verifyAdminPin}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { paddingHorizontal: 16 },
  pageTitle: { fontSize: 26, fontFamily: 'Inter_700Bold', marginBottom: 20 },
  attendanceCard: { borderRadius: 14, borderWidth: 1, padding: 16, gap: 12 },
  streakRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  streakNum: { fontSize: 48, fontFamily: 'Inter_700Bold', lineHeight: 52 },
  streakLabel: { fontSize: 13, fontFamily: 'Inter_400Regular' },
  streakRight: { alignItems: 'flex-end', gap: 8 },
  checkInBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12 },
  checkInText: { fontSize: 14, fontFamily: 'Inter_600SemiBold' },
  totalVisits: { fontSize: 11, fontFamily: 'Inter_400Regular' },
  streakBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, alignSelf: 'flex-start' },
  streakBadgeText: { fontSize: 12, fontFamily: 'Inter_600SemiBold' },
  goalCard: { borderRadius: 12, borderWidth: 1, padding: 14, gap: 10, marginBottom: 8 },
  goalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  goalType: { fontSize: 14, fontFamily: 'Inter_600SemiBold' },
  goalPct: { fontSize: 14, fontFamily: 'Inter_700Bold' },
  goalTrack: { height: 6, borderRadius: 3, overflow: 'hidden' },
  goalFill: { height: '100%', borderRadius: 3 },
  goalValues: { fontSize: 11, fontFamily: 'Inter_400Regular' },
  measureCard: { borderRadius: 12, borderWidth: 1, padding: 14, gap: 12 },
  measureGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  measureItem: { borderRadius: 10, padding: 10, alignItems: 'center', width: '30%' },
  measureValue: { fontSize: 15, fontFamily: 'Inter_700Bold' },
  measureLabel: { fontSize: 10, fontFamily: 'Inter_400Regular' },
  measureDate: { fontSize: 11, fontFamily: 'Inter_400Regular', textAlign: 'right' },
  nutritionCard: { borderRadius: 12, borderWidth: 1, padding: 14, gap: 12 },
  nutritionGrid: { flexDirection: 'row', gap: 8 },
  nutritionItem: { flex: 1, borderRadius: 10, padding: 10, alignItems: 'center', gap: 2 },
  nutritionValue: { fontSize: 18, fontFamily: 'Inter_700Bold' },
  nutritionLabel: { fontSize: 10, fontFamily: 'Inter_400Regular' },
  nutritionType: { fontSize: 10, fontFamily: 'Inter_400Regular' },
  waterRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  waterText: { fontSize: 13, fontFamily: 'Inter_400Regular' },
  editBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 8, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 8, alignSelf: 'flex-start' },
  editBtnText: { fontSize: 12, fontFamily: 'Inter_500Medium' },
  nutritionEmpty: { borderRadius: 12, borderWidth: 1, padding: 24, alignItems: 'center', gap: 8 },
  nutritionEmptyText: { fontSize: 14, fontFamily: 'Inter_600SemiBold' },
  nutritionForm: { borderRadius: 12, borderWidth: 1, padding: 14, gap: 10, marginTop: 10 },
  formTitle: { fontSize: 15, fontFamily: 'Inter_700Bold', marginBottom: 4 },
  formInput: { borderRadius: 10, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14, fontFamily: 'Inter_400Regular' },
  formBtns: { flexDirection: 'row', gap: 8, marginTop: 4 },
  cancelBtn: { flex: 1, borderRadius: 10, borderWidth: 1, paddingVertical: 11, alignItems: 'center' },
  cancelText: { fontSize: 14, fontFamily: 'Inter_500Medium' },
  saveBtn: { flex: 1, borderRadius: 10, paddingVertical: 11, alignItems: 'center' },
  saveText: { fontSize: 14, fontFamily: 'Inter_600SemiBold', color: '#FFFFFF' },
  adminCard: { borderRadius: 14, borderWidth: 1, padding: 16, gap: 12 },
  adminRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  adminIconWrap: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  adminTitle: { fontSize: 15, fontFamily: 'Inter_600SemiBold' },
  adminSub: { fontSize: 12, fontFamily: 'Inter_400Regular', marginTop: 1 },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderRadius: 10, paddingVertical: 10, paddingHorizontal: 14, alignSelf: 'flex-start' },
  logoutText: { fontSize: 13, fontFamily: 'Inter_600SemiBold' },
  profileCard: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 16, borderWidth: 1, padding: 14, marginBottom: 20 },
  profileAvatar: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  profileAvatarText: { fontSize: 20, fontFamily: 'Inter_700Bold' },
  profileName: { fontSize: 15, fontFamily: 'Inter_600SemiBold' },
  profileEmail: { fontSize: 12, fontFamily: 'Inter_400Regular', marginTop: 1 },
  profileBadge: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10 },
  profileBadgeText: { fontSize: 12, fontFamily: 'Inter_500Medium' },
  signOutCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderWidth: 1, borderRadius: 14, paddingVertical: 14 },
  signOutCardText: { fontSize: 15, fontFamily: 'Inter_600SemiBold', color: '#FF4444' },
});
