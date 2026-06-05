import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useColors } from '@/hooks/useColors';

const PIN_LENGTH = 4;
const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'];

interface Props {
  visible: boolean;
  onSuccess: () => void;
  onDismiss: () => void;
  verifyPin: (pin: string) => boolean;
}

export function AdminPinModal({ visible, onSuccess, onDismiss, verifyPin }: Props) {
  const colors = useColors();
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const shakeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) {
      setPin('');
      setError(false);
    }
  }, [visible]);

  useEffect(() => {
    if (pin.length === PIN_LENGTH) {
      if (verifyPin(pin)) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setTimeout(() => {
          setPin('');
          onSuccess();
        }, 150);
      } else {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        setError(true);
        Animated.sequence([
          Animated.timing(shakeAnim, { toValue: 10, duration: 60, useNativeDriver: true }),
          Animated.timing(shakeAnim, { toValue: -10, duration: 60, useNativeDriver: true }),
          Animated.timing(shakeAnim, { toValue: 8, duration: 60, useNativeDriver: true }),
          Animated.timing(shakeAnim, { toValue: -8, duration: 60, useNativeDriver: true }),
          Animated.timing(shakeAnim, { toValue: 0, duration: 60, useNativeDriver: true }),
        ]).start(() => {
          setPin('');
          setError(false);
        });
      }
    }
  }, [pin]);

  function handleKey(key: string) {
    if (key === 'del') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setPin(p => p.slice(0, -1));
      return;
    }
    if (key === '') return;
    if (pin.length >= PIN_LENGTH) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setPin(p => p + key);
  }

  const dotColor = error ? colors.destructive : colors.primary;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onDismiss}>
      <View style={styles.overlay}>
        <View style={[styles.sheet, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {/* Header */}
          <View style={styles.header}>
            <View style={[styles.iconWrap, { backgroundColor: colors.primary + '20' }]}>
              <Feather name="shield" size={26} color={colors.primary} />
            </View>
            <Text style={[styles.title, { color: colors.foreground }]}>Admin Access</Text>
            <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
              Enter your 4-digit PIN to continue
            </Text>
          </View>

          {/* Dots */}
          <Animated.View style={[styles.dots, { transform: [{ translateX: shakeAnim }] }]}>
            {Array.from({ length: PIN_LENGTH }).map((_, i) => (
              <View
                key={i}
                style={[
                  styles.dot,
                  {
                    backgroundColor: i < pin.length ? dotColor : 'transparent',
                    borderColor: i < pin.length ? dotColor : colors.border,
                  },
                ]}
              />
            ))}
          </Animated.View>

          {error && (
            <Text style={[styles.errorText, { color: colors.destructive }]}>Incorrect PIN. Try again.</Text>
          )}

          {/* Keypad */}
          <View style={styles.keypad}>
            {KEYS.map((key, i) => {
              const isEmpty = key === '';
              const isDel = key === 'del';
              return (
                <Pressable
                  key={i}
                  onPress={() => handleKey(key)}
                  disabled={isEmpty}
                  style={({ pressed }) => [
                    styles.key,
                    !isEmpty && !isDel && {
                      backgroundColor: pressed ? colors.primary + '20' : colors.secondary,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  {isDel ? (
                    <Feather name="delete" size={20} color={colors.mutedForeground} />
                  ) : (
                    <Text style={[styles.keyText, { color: isEmpty ? 'transparent' : colors.foreground }]}>
                      {key}
                    </Text>
                  )}
                </Pressable>
              );
            })}
          </View>

          {/* Cancel */}
          <Pressable onPress={onDismiss} style={styles.cancelBtn}>
            <Text style={[styles.cancelText, { color: colors.mutedForeground }]}>Cancel</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    borderBottomWidth: 0,
    paddingHorizontal: 32,
    paddingTop: 28,
    paddingBottom: 40,
    alignItems: 'center',
    gap: 20,
  },
  header: { alignItems: 'center', gap: 8 },
  iconWrap: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  title: { fontSize: 20, fontFamily: 'Inter_700Bold' },
  subtitle: { fontSize: 13, fontFamily: 'Inter_400Regular', textAlign: 'center' },
  dots: { flexDirection: 'row', gap: 16, marginVertical: 4 },
  dot: { width: 16, height: 16, borderRadius: 8, borderWidth: 2 },
  errorText: { fontSize: 13, fontFamily: 'Inter_500Medium', marginTop: -8 },
  keypad: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: 264,
    gap: 12,
    justifyContent: 'center',
  },
  key: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyText: { fontSize: 22, fontFamily: 'Inter_500Medium' },
  cancelBtn: { paddingVertical: 8, paddingHorizontal: 24 },
  cancelText: { fontSize: 15, fontFamily: 'Inter_500Medium' },
});
