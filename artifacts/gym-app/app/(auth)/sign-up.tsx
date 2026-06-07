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
import { useAuth } from '@/context/AuthContext';

const C = {
  bg: '#0A0A0A',
  card: '#141414',
  border: '#2A2A2A',
  fg: '#FFFFFF',
  muted: '#888888',
  primary: '#FF5E1A',
  error: '#FF4444',
  input: '#1C1C1C',
  inputBorder: '#333333',
  success: '#22C55E',
};

type Fields = {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
};

type FieldErrors = Partial<Record<keyof Fields, string>>;

function validateEmail(v: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
}

function validatePhone(v: string) {
  return /^[0-9+\-\s()]{7,15}$/.test(v.trim());
}

export default function SignUpScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { signUp } = useAuth();

  const [fields, setFields] = useState<Fields>({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [showPw, setShowPw] = useState(false);
  const [showCPw, setShowCPw] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [loading, setLoading] = useState(false);

  function set(key: keyof Fields, value: string) {
    setFields(prev => ({ ...prev, [key]: value }));
    setErrors(prev => { const n = { ...prev }; delete n[key]; return n; });
  }

  function validate(): boolean {
    const e: FieldErrors = {};
    if (!fields.fullName.trim() || fields.fullName.trim().length < 2)
      e.fullName = 'Full name must be at least 2 characters';
    if (!fields.email.trim())
      e.email = 'Email is required';
    else if (!validateEmail(fields.email))
      e.email = 'Enter a valid email address';
    if (!fields.phone.trim())
      e.phone = 'Mobile number is required';
    else if (!validatePhone(fields.phone))
      e.phone = 'Enter a valid mobile number';
    if (!fields.password)
      e.password = 'Password is required';
    else if (fields.password.length < 6)
      e.password = 'Password must be at least 6 characters';
    if (!fields.confirmPassword)
      e.confirmPassword = 'Please confirm your password';
    else if (fields.password !== fields.confirmPassword)
      e.confirmPassword = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSignUp() {
    if (!validate()) return;
    setLoading(true);
    try {
      await signUp({
        fullName: fields.fullName.trim(),
        email: fields.email.trim(),
        phone: fields.phone.trim(),
        password: fields.password,
      });
    } catch (err: unknown) {
      Alert.alert('Sign Up Failed', err instanceof Error ? err.message : 'Please try again.');
    } finally {
      setLoading(false);
    }
  }

  const inputConfig: { key: keyof Fields; label: string; placeholder: string; icon: string; keyboard?: 'email-address' | 'phone-pad'; secure?: boolean; showToggle?: boolean; onToggle?: () => void }[] = [
    { key: 'fullName', label: 'Full Name', placeholder: 'John Smith', icon: 'user' },
    { key: 'email', label: 'Email Address', placeholder: 'you@email.com', icon: 'mail', keyboard: 'email-address' },
    { key: 'phone', label: 'Mobile Number', placeholder: '+1 234 567 8900', icon: 'phone', keyboard: 'phone-pad' },
    { key: 'password', label: 'Password', placeholder: 'Min 6 characters', icon: 'lock', secure: !showPw, showToggle: true, onToggle: () => setShowPw(p => !p) },
    { key: 'confirmPassword', label: 'Confirm Password', placeholder: 'Re-enter password', icon: 'lock', secure: !showCPw, showToggle: true, onToggle: () => setShowCPw(p => !p) },
  ];

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        style={styles.flex}
        contentContainerStyle={[
          styles.container,
          { paddingTop: insets.top + 32, paddingBottom: insets.bottom + 32 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Brand */}
        <View style={styles.brand}>
          <View style={styles.logoCircle}>
            <Feather name="zap" size={26} color={C.primary} />
          </View>
          <Text style={styles.appName}>EnergyFitness</Text>
          <Text style={styles.tagline}>Create Your Account</Text>
        </View>

        {/* Form Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Get Started</Text>
          <Text style={styles.cardSub}>Fill in your details below</Text>

          {inputConfig.map(cfg => (
            <View key={cfg.key} style={styles.field}>
              <Text style={styles.label}>{cfg.label}</Text>
              <View style={[styles.inputRow, errors[cfg.key] ? styles.inputErr : null]}>
                <Feather name={cfg.icon as 'user' | 'mail' | 'phone' | 'lock'} size={16} color={C.muted} />
                <TextInput
                  style={styles.input}
                  placeholder={cfg.placeholder}
                  placeholderTextColor={C.muted}
                  value={fields[cfg.key]}
                  onChangeText={v => set(cfg.key, v)}
                  keyboardType={cfg.keyboard ?? 'default'}
                  autoCapitalize={cfg.key === 'fullName' ? 'words' : 'none'}
                  autoCorrect={false}
                  secureTextEntry={cfg.secure}
                  returnKeyType={cfg.key === 'confirmPassword' ? 'done' : 'next'}
                  onSubmitEditing={cfg.key === 'confirmPassword' ? handleSignUp : undefined}
                />
                {cfg.showToggle && (
                  <Pressable onPress={cfg.onToggle} hitSlop={8}>
                    <Feather
                      name={cfg.key === 'password' ? (showPw ? 'eye-off' : 'eye') : (showCPw ? 'eye-off' : 'eye')}
                      size={16}
                      color={C.muted}
                    />
                  </Pressable>
                )}
              </View>
              {errors[cfg.key] ? <Text style={styles.errText}>{errors[cfg.key]}</Text> : null}
            </View>
          ))}

          {/* Password strength hint */}
          {fields.password.length > 0 && fields.password.length < 6 && (
            <View style={styles.hintRow}>
              <Feather name="info" size={12} color={C.muted} />
              <Text style={styles.hintText}>Use at least 6 characters for a stronger password</Text>
            </View>
          )}

          <Pressable
            style={[styles.btn, loading && styles.btnDisabled]}
            onPress={handleSignUp}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFF" size="small" />
            ) : (
              <>
                <Feather name="user-plus" size={16} color="#FFF" />
                <Text style={styles.btnText}>Create Account</Text>
              </>
            )}
          </Pressable>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Already have an account? </Text>
          <Pressable onPress={() => router.replace('/(auth)/sign-in' as never)}>
            <Text style={styles.footerLink}>Sign In</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: C.bg },
  container: { paddingHorizontal: 24 },
  brand: { alignItems: 'center', marginBottom: 28 },
  logoCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: C.primary + '18',
    borderWidth: 1.5,
    borderColor: C.primary + '40',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  appName: { fontSize: 24, fontFamily: 'Inter_700Bold', color: C.fg, letterSpacing: -0.5 },
  tagline: { fontSize: 13, fontFamily: 'Inter_400Regular', color: C.muted, marginTop: 3 },
  card: {
    backgroundColor: C.card,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.border,
    padding: 24,
    gap: 14,
  },
  cardTitle: { fontSize: 20, fontFamily: 'Inter_700Bold', color: C.fg },
  cardSub: { fontSize: 13, fontFamily: 'Inter_400Regular', color: C.muted, marginTop: -6 },
  field: { gap: 6 },
  label: { fontSize: 13, fontFamily: 'Inter_500Medium', color: '#BBBBBB' },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: C.input,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.inputBorder,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  inputErr: { borderColor: C.error },
  input: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: C.fg,
    paddingVertical: 0,
  },
  errText: { fontSize: 12, fontFamily: 'Inter_400Regular', color: C.error },
  hintRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: -4 },
  hintText: { fontSize: 11, fontFamily: 'Inter_400Regular', color: C.muted },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: C.primary,
    borderRadius: 14,
    paddingVertical: 15,
    marginTop: 4,
  },
  btnDisabled: { opacity: 0.6 },
  btnText: { fontSize: 15, fontFamily: 'Inter_600SemiBold', color: '#FFF' },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
  },
  footerText: { fontSize: 14, fontFamily: 'Inter_400Regular', color: C.muted },
  footerLink: { fontSize: 14, fontFamily: 'Inter_600SemiBold', color: C.primary },
});
