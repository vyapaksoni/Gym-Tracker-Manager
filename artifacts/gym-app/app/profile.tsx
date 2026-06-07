import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth, AUTH_ENABLED } from '@/context/AuthContext';
import { useColors } from '@/hooks/useColors';

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  } catch { return iso; }
}

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const colors = useColors();
  const { user, updateProfile, signOut } = useAuth();

  const [editing, setEditing] = useState(false);
  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [nameErr, setNameErr] = useState('');
  const [saving, setSaving] = useState(false);

  if (!AUTH_ENABLED || !user) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Feather name="user-x" size={40} color={colors.mutedForeground} />
        <Text style={[styles.noUserText, { color: colors.mutedForeground }]}>
          No profile available
        </Text>
        <Pressable onPress={() => router.back()} style={[styles.backBtn, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.backBtnText, { color: colors.foreground }]}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  const initial = user.fullName.charAt(0).toUpperCase();

  function startEdit() {
    setFullName(user!.fullName);
    setPhone(user!.phone);
    setNameErr('');
    setEditing(true);
  }

  function cancelEdit() {
    setEditing(false);
    setNameErr('');
  }

  async function handleSave() {
    if (!fullName.trim() || fullName.trim().length < 2) {
      setNameErr('Name must be at least 2 characters');
      return;
    }
    setSaving(true);
    try {
      await updateProfile({ fullName: fullName.trim(), phone: phone.trim() });
      setEditing(false);
    } catch (err: unknown) {
      Alert.alert('Update Failed', err instanceof Error ? err.message : 'Please try again.');
    } finally {
      setSaving(false);
    }
  }

  function handleSignOut() {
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
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={[
          styles.container,
          { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 32 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={[styles.backCircle, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather name="arrow-left" size={18} color={colors.foreground} />
          </Pressable>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>My Profile</Text>
          {!editing ? (
            <Pressable onPress={startEdit} style={[styles.editCircle, { backgroundColor: colors.primary + '20', borderColor: colors.primary + '40' }]}>
              <Feather name="edit-2" size={15} color={colors.primary} />
            </Pressable>
          ) : (
            <View style={styles.editCircle} />
          )}
        </View>

        {/* Avatar */}
        <View style={styles.avatarSection}>
          <View style={[styles.avatar, { backgroundColor: colors.primary + '20', borderColor: colors.primary }]}>
            <Text style={[styles.avatarText, { color: colors.primary }]}>{initial}</Text>
          </View>
          {!editing && (
            <Text style={[styles.displayName, { color: colors.foreground }]}>{user.fullName}</Text>
          )}
          {!editing && user.phone ? (
            <Text style={[styles.displayPhone, { color: colors.mutedForeground }]}>{user.phone}</Text>
          ) : null}
        </View>

        {/* Info Card */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Account Details</Text>

          {editing ? (
            <>
              {/* Edit mode */}
              <View style={styles.editField}>
                <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Full Name</Text>
                <TextInput
                  style={[styles.textInput, { backgroundColor: colors.input, borderColor: nameErr ? '#FF4444' : colors.border, color: colors.foreground }]}
                  value={fullName}
                  onChangeText={v => { setFullName(v); setNameErr(''); }}
                  placeholder="Your full name"
                  placeholderTextColor={colors.mutedForeground}
                  autoCapitalize="words"
                />
                {nameErr ? <Text style={styles.errText}>{nameErr}</Text> : null}
              </View>

              <View style={styles.editField}>
                <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Mobile Number</Text>
                <TextInput
                  style={[styles.textInput, { backgroundColor: colors.input, borderColor: colors.border, color: colors.foreground }]}
                  value={phone}
                  onChangeText={setPhone}
                  placeholder="Your phone number"
                  placeholderTextColor={colors.mutedForeground}
                  keyboardType="phone-pad"
                />
              </View>

              <View style={[styles.readField, { borderTopColor: colors.border }]}>
                <View style={[styles.readIcon, { backgroundColor: colors.secondary }]}>
                  <Feather name="mail" size={14} color={colors.mutedForeground} />
                </View>
                <View>
                  <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Email (cannot be changed)</Text>
                  <Text style={[styles.fieldValue, { color: colors.foreground }]}>{user.email}</Text>
                </View>
              </View>

              <View style={styles.editBtns}>
                <Pressable onPress={cancelEdit} style={[styles.cancelBtn, { borderColor: colors.border }]}>
                  <Text style={[styles.cancelText, { color: colors.mutedForeground }]}>Cancel</Text>
                </Pressable>
                <Pressable onPress={handleSave} disabled={saving} style={[styles.saveBtn, { backgroundColor: colors.primary }]}>
                  {saving
                    ? <ActivityIndicator color="#FFF" size="small" />
                    : <Text style={styles.saveText}>Save Changes</Text>
                  }
                </Pressable>
              </View>
            </>
          ) : (
            <>
              {[
                { icon: 'user', label: 'Full Name', value: user.fullName },
                { icon: 'mail', label: 'Email Address', value: user.email },
                { icon: 'phone', label: 'Mobile Number', value: user.phone || 'Not provided' },
                { icon: 'calendar', label: 'Member Since', value: formatDate(user.joinDate) },
              ].map((row, i) => (
                <View
                  key={row.label}
                  style={[styles.readField, i > 0 ? { borderTopWidth: 1, borderTopColor: colors.border } : {}]}
                >
                  <View style={[styles.readIcon, { backgroundColor: colors.secondary }]}>
                    <Feather name={row.icon as 'user' | 'mail' | 'phone' | 'calendar'} size={14} color={colors.mutedForeground} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>{row.label}</Text>
                    <Text style={[styles.fieldValue, { color: colors.foreground }]}>{row.value}</Text>
                  </View>
                </View>
              ))}
            </>
          )}
        </View>

        {/* Sign Out */}
        <Pressable onPress={handleSignOut} style={[styles.signOutBtn, { borderColor: '#FF444430', backgroundColor: '#FF44440C' }]}>
          <Feather name="log-out" size={16} color="#FF4444" />
          <Text style={[styles.signOutText, { color: '#FF4444' }]}>Sign Out</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  noUserText: { fontSize: 14, fontFamily: 'Inter_400Regular' },
  backBtn: { borderRadius: 10, borderWidth: 1, paddingHorizontal: 16, paddingVertical: 10, marginTop: 8 },
  backBtnText: { fontSize: 14, fontFamily: 'Inter_500Medium' },
  container: { paddingHorizontal: 16 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 },
  headerTitle: { fontSize: 18, fontFamily: 'Inter_700Bold' },
  backCircle: { width: 38, height: 38, borderRadius: 19, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  editCircle: { width: 38, height: 38, borderRadius: 19, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  avatarSection: { alignItems: 'center', marginBottom: 28, gap: 8 },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 36, fontFamily: 'Inter_700Bold' },
  displayName: { fontSize: 20, fontFamily: 'Inter_700Bold' },
  displayPhone: { fontSize: 13, fontFamily: 'Inter_400Regular' },
  card: { borderRadius: 16, borderWidth: 1, padding: 20, gap: 0, marginBottom: 20 },
  sectionTitle: { fontSize: 14, fontFamily: 'Inter_600SemiBold', marginBottom: 16 },
  readField: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  readIcon: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  fieldLabel: { fontSize: 11, fontFamily: 'Inter_400Regular', marginBottom: 2 },
  fieldValue: { fontSize: 14, fontFamily: 'Inter_500Medium' },
  editField: { gap: 6, marginBottom: 12 },
  textInput: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
  },
  errText: { fontSize: 12, fontFamily: 'Inter_400Regular', color: '#FF4444' },
  editBtns: { flexDirection: 'row', gap: 10, marginTop: 8 },
  cancelBtn: { flex: 1, borderWidth: 1, borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  cancelText: { fontSize: 14, fontFamily: 'Inter_500Medium' },
  saveBtn: { flex: 1, borderRadius: 12, paddingVertical: 12, alignItems: 'center', justifyContent: 'center', minHeight: 46 },
  saveText: { fontSize: 14, fontFamily: 'Inter_600SemiBold', color: '#FFF' },
  signOutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: 14,
    paddingVertical: 14,
  },
  signOutText: { fontSize: 15, fontFamily: 'Inter_600SemiBold' },
});
