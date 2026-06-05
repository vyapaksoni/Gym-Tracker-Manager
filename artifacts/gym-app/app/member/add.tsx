import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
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
import { useApp } from '@/context/AppContext';
import { useColors } from '@/hooks/useColors';
import type { Member } from '@/types';

export default function AddMemberScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { addMember, updateMember, members, plans } = useApp();
  const { edit } = useLocalSearchParams<{ edit?: string }>();
  const editingMember = edit ? members.find(m => m.id === edit) : null;

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<'male' | 'female' | 'other'>('male');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [medicalNotes, setMedicalNotes] = useState('');
  const [planId, setPlanId] = useState(plans[0]?.id ?? '');

  useEffect(() => {
    if (editingMember) {
      setFullName(editingMember.fullName);
      setPhone(editingMember.phone);
      setEmail(editingMember.email);
      setAge(String(editingMember.age));
      setGender(editingMember.gender);
      setHeight(String(editingMember.height));
      setWeight(String(editingMember.weight));
      setEmergencyContact(editingMember.emergencyContact);
      setMedicalNotes(editingMember.medicalNotes);
      setPlanId(editingMember.planId);
    }
  }, [editingMember]);

  function handleSave() {
    if (!fullName.trim() || !phone.trim()) {
      Alert.alert('Missing Fields', 'Full name and phone are required.');
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const now = new Date().toISOString().split('T')[0];
    const selectedPlan = plans.find(p => p.id === planId);
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + (selectedPlan?.duration ?? 30));

    if (editingMember) {
      updateMember({
        ...editingMember,
        fullName: fullName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        age: Number(age) || editingMember.age,
        gender,
        height: Number(height) || editingMember.height,
        weight: Number(weight) || editingMember.weight,
        emergencyContact: emergencyContact.trim(),
        medicalNotes: medicalNotes.trim(),
        planId,
      });
      router.back();
    } else {
      const newId = `m_${Date.now()}`;
      const newMember: Member = {
        id: newId,
        fullName: fullName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        age: Number(age) || 0,
        gender,
        height: Number(height) || 0,
        weight: Number(weight) || 0,
        membershipId: `GYM-${String(members.length + 1).padStart(3, '0')}`,
        joinDate: now,
        emergencyContact: emergencyContact.trim(),
        medicalNotes: medicalNotes.trim(),
        planId,
        subscriptionStart: now,
        subscriptionEnd: endDate.toISOString().split('T')[0],
        status: 'active',
        goals: [],
        measurements: [],
      };
      addMember(newMember);
      router.back();
    }
  }

  function Field({ label, value, setter, placeholder, keyboardType, multiline }: {
    label: string;
    value: string;
    setter: (v: string) => void;
    placeholder?: string;
    keyboardType?: any;
    multiline?: boolean;
  }) {
    return (
      <View style={styles.fieldWrap}>
        <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>{label}</Text>
        <TextInput
          style={[
            styles.input,
            { backgroundColor: colors.input, borderColor: colors.border, color: colors.foreground },
            multiline && { height: 80, textAlignVertical: 'top' },
          ]}
          value={value}
          onChangeText={setter}
          placeholder={placeholder ?? label}
          placeholderTextColor={colors.mutedForeground}
          keyboardType={keyboardType ?? 'default'}
          multiline={multiline}
        />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 16, borderBottomColor: colors.border }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="x" size={22} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>
          {editingMember ? 'Edit Member' : 'New Member'}
        </Text>
        <Pressable onPress={handleSave} style={[styles.saveHeaderBtn, { backgroundColor: colors.primary }]}>
          <Text style={styles.saveHeaderText}>Save</Text>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Field label="Full Name *" value={fullName} setter={setFullName} placeholder="John Doe" />
        <Field label="Phone *" value={phone} setter={setPhone} placeholder="+1 555-0100" keyboardType="phone-pad" />
        <Field label="Email" value={email} setter={setEmail} placeholder="john@example.com" keyboardType="email-address" />
        <Field label="Age" value={age} setter={setAge} placeholder="25" keyboardType="numeric" />

        {/* Gender */}
        <View style={styles.fieldWrap}>
          <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Gender</Text>
          <View style={styles.genderRow}>
            {(['male', 'female', 'other'] as const).map(g => (
              <Pressable
                key={g}
                onPress={() => setGender(g)}
                style={[
                  styles.genderPill,
                  {
                    backgroundColor: gender === g ? colors.primary : colors.muted,
                    borderColor: gender === g ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text style={[styles.genderText, { color: gender === g ? '#FFF' : colors.mutedForeground }]}>
                  {g.charAt(0).toUpperCase() + g.slice(1)}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <Field label="Height (cm)" value={height} setter={setHeight} placeholder="175" keyboardType="numeric" />
        <Field label="Weight (kg)" value={weight} setter={setWeight} placeholder="75" keyboardType="numeric" />
        <Field label="Emergency Contact" value={emergencyContact} setter={setEmergencyContact} placeholder="+1 555-0200" keyboardType="phone-pad" />
        <Field label="Medical Notes" value={medicalNotes} setter={setMedicalNotes} placeholder="Any relevant medical conditions..." multiline />

        {/* Plan */}
        <View style={styles.fieldWrap}>
          <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Subscription Plan</Text>
          {plans.map(p => (
            <Pressable
              key={p.id}
              onPress={() => setPlanId(p.id)}
              style={[
                styles.planCard,
                {
                  backgroundColor: planId === p.id ? colors.primary + '15' : colors.card,
                  borderColor: planId === p.id ? colors.primary : colors.border,
                },
              ]}
            >
              <View style={styles.planTop}>
                <Text style={[styles.planName, { color: colors.foreground }]}>{p.name}</Text>
                <Text style={[styles.planPrice, { color: colors.primary }]}>${p.price}/mo</Text>
              </View>
              <Text style={[styles.planDuration, { color: colors.mutedForeground }]}>{p.duration} days</Text>
              <Text style={[styles.planBenefits, { color: colors.mutedForeground }]}>
                {p.benefits.slice(0, 2).join(' · ')}
              </Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1 },
  backBtn: { padding: 4 },
  headerTitle: { flex: 1, textAlign: 'center', fontSize: 17, fontFamily: 'Inter_600SemiBold' },
  saveHeaderBtn: { paddingHorizontal: 16, paddingVertical: 7, borderRadius: 10 },
  saveHeaderText: { fontSize: 14, fontFamily: 'Inter_600SemiBold', color: '#FFFFFF' },
  content: { padding: 16, gap: 16 },
  fieldWrap: { gap: 6 },
  fieldLabel: { fontSize: 12, fontFamily: 'Inter_500Medium', textTransform: 'uppercase', letterSpacing: 0.5 },
  input: { borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, fontFamily: 'Inter_400Regular' },
  genderRow: { flexDirection: 'row', gap: 8 },
  genderPill: { flex: 1, paddingVertical: 10, borderRadius: 10, borderWidth: 1, alignItems: 'center' },
  genderText: { fontSize: 13, fontFamily: 'Inter_600SemiBold' },
  planCard: { borderRadius: 12, borderWidth: 1, padding: 14, gap: 4, marginBottom: 8 },
  planTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  planName: { fontSize: 15, fontFamily: 'Inter_600SemiBold' },
  planPrice: { fontSize: 15, fontFamily: 'Inter_700Bold' },
  planDuration: { fontSize: 12, fontFamily: 'Inter_400Regular' },
  planBenefits: { fontSize: 11, fontFamily: 'Inter_400Regular' },
});
