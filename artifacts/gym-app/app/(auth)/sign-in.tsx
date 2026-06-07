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
};

export default function SignInScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { signIn } = useAuth();

  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  function validate(): boolean {
    const e: Record<string, string> = {};
    if (!emailOrPhone.trim()) e.emailOrPhone = 'Email or phone is required';
    if (!password) e.password = 'Password is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function clearError(key: string) {
    setErrors(prev => { const n = { ...prev }; delete n[key]; return n; });
  }

  async function handleSignIn() {
    if (!validate()) return;
    setLoading(true);
    try {
      await signIn(emailOrPhone.trim(), password);
    } catch (err: unknown) {
      Alert.alert('Sign In Failed', err instanceof Error ? err.message : 'Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        style={styles.flex}
        contentContainerStyle={[
          styles.container,
          { paddingTop: insets.top + 48, paddingBottom: insets.bottom + 32 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Brand */}
        <View style={styles.brand}>
          <View style={styles.logoCircle}>
            <Feather name="zap" size={30} color={C.primary} />
          </View>
          <Text style={styles.appName}>EnergyFitness</Text>
          <Text style={styles.tagline}>Your Fitness Journey Starts Here</Text>
        </View>

        {/* Form Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Welcome Back</Text>
          <Text style={styles.cardSub}>Sign in to continue</Text>

          {/* Email / Phone */}
          <View style={styles.field}>
            <Text style={styles.label}>Email or Phone Number</Text>
            <View style={[styles.inputRow, errors.emailOrPhone ? styles.inputErr : null]}>
              <Feather name="mail" size={16} color={C.muted} />
              <TextInput
                style={styles.input}
                placeholder="you@email.com or 9876543210"
                placeholderTextColor={C.muted}
                value={emailOrPhone}
                onChangeText={v => { setEmailOrPhone(v); clearError('emailOrPhone'); }}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="next"
              />
            </View>
            {errors.emailOrPhone ? <Text style={styles.errText}>{errors.emailOrPhone}</Text> : null}
          </View>

          {/* Password */}
          <View style={styles.field}>
            <Text style={styles.label}>Password</Text>
            <View style={[styles.inputRow, errors.password ? styles.inputErr : null]}>
              <Feather name="lock" size={16} color={C.muted} />
              <TextInput
                style={styles.input}
                placeholder="Enter your password"
                placeholderTextColor={C.muted}
                value={password}
                onChangeText={v => { setPassword(v); clearError('password'); }}
                secureTextEntry={!showPw}
                returnKeyType="done"
                onSubmitEditing={handleSignIn}
              />
              <Pressable onPress={() => setShowPw(p => !p)} hitSlop={8}>
                <Feather name={showPw ? 'eye-off' : 'eye'} size={16} color={C.muted} />
              </Pressable>
            </View>
            {errors.password ? <Text style={styles.errText}>{errors.password}</Text> : null}
          </View>

          {/* Button */}
          <Pressable
            style={[styles.btn, loading && styles.btnDisabled]}
            onPress={handleSignIn}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFF" size="small" />
            ) : (
              <>
                <Feather name="log-in" size={16} color="#FFF" />
                <Text style={styles.btnText}>Sign In</Text>
              </>
            )}
          </Pressable>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Don't have an account? </Text>
          <Pressable onPress={() => router.replace('/(auth)/sign-up' as never)}>
            <Text style={styles.footerLink}>Sign Up</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: C.bg },
  container: { paddingHorizontal: 24 },
  brand: { alignItems: 'center', marginBottom: 36 },
  logoCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: C.primary + '18',
    borderWidth: 1.5,
    borderColor: C.primary + '40',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  appName: { fontSize: 26, fontFamily: 'Inter_700Bold', color: C.fg, letterSpacing: -0.5 },
  tagline: { fontSize: 13, fontFamily: 'Inter_400Regular', color: C.muted, marginTop: 4 },
  card: {
    backgroundColor: C.card,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.border,
    padding: 24,
    gap: 16,
  },
  cardTitle: { fontSize: 20, fontFamily: 'Inter_700Bold', color: C.fg },
  cardSub: { fontSize: 13, fontFamily: 'Inter_400Regular', color: C.muted, marginTop: -8 },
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
