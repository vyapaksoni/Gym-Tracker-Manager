import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? '').replace(/\/$/, '');
export const AUTH_ENABLED = API_URL.length > 0;

const KEYS = {
  TOKEN: 'ef_auth_token',
  USER: 'ef_auth_user',
};

export type AuthUser = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  joinDate: string;
};

export type SignUpData = {
  fullName: string;
  email: string;
  phone: string;
  password: string;
};

type AuthContextType = {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  signIn: (emailOrPhone: string, password: string) => Promise<void>;
  signUp: (data: SignUpData) => Promise<void>;
  signOut: () => Promise<void>;
  updateProfile: (data: { fullName: string; phone: string }) => Promise<void>;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        if (!AUTH_ENABLED) { setIsLoading(false); return; }
        const [t, u] = await Promise.all([
          AsyncStorage.getItem(KEYS.TOKEN),
          AsyncStorage.getItem(KEYS.USER),
        ]);
        if (t && u) {
          setToken(t);
          setUser(JSON.parse(u) as AuthUser);
          try {
            const r = await fetch(`${API_URL}/api/auth/me`, {
              headers: { Authorization: `Bearer ${t}` },
            });
            if (r.ok) {
              const d = await r.json() as { user: AuthUser };
              setUser(d.user);
              await AsyncStorage.setItem(KEYS.USER, JSON.stringify(d.user));
            } else if (r.status === 401) {
              await AsyncStorage.multiRemove([KEYS.TOKEN, KEYS.USER]);
              setToken(null); setUser(null);
            }
          } catch { /* offline — keep local session */ }
        }
      } catch { /* storage error */ }
      setIsLoading(false);
    })();
  }, []);

  const signIn = useCallback(async (emailOrPhone: string, password: string) => {
    const r = await fetch(`${API_URL}/api/auth/signin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ emailOrPhone, password }),
    });
    const d = await r.json() as { token?: string; user?: AuthUser; error?: string };
    if (!r.ok) throw new Error(d.error ?? 'Sign in failed');
    await AsyncStorage.setItem(KEYS.TOKEN, d.token!);
    await AsyncStorage.setItem(KEYS.USER, JSON.stringify(d.user!));
    setToken(d.token!);
    setUser(d.user!);
  }, []);

  const signUp = useCallback(async (data: SignUpData) => {
    const r = await fetch(`${API_URL}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const d = await r.json() as { token?: string; user?: AuthUser; error?: string };
    if (!r.ok) throw new Error(d.error ?? 'Sign up failed');
    await AsyncStorage.setItem(KEYS.TOKEN, d.token!);
    await AsyncStorage.setItem(KEYS.USER, JSON.stringify(d.user!));
    setToken(d.token!);
    setUser(d.user!);
  }, []);

  const signOut = useCallback(async () => {
    await AsyncStorage.multiRemove([KEYS.TOKEN, KEYS.USER]);
    setToken(null);
    setUser(null);
  }, []);

  const updateProfile = useCallback(async (data: { fullName: string; phone: string }) => {
    if (!token) throw new Error('Not authenticated');
    const r = await fetch(`${API_URL}/api/auth/profile`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(data),
    });
    const d = await r.json() as { user?: AuthUser; error?: string };
    if (!r.ok) throw new Error(d.error ?? 'Update failed');
    setUser(d.user!);
    await AsyncStorage.setItem(KEYS.USER, JSON.stringify(d.user!));
  }, [token]);

  const isAuthenticated = AUTH_ENABLED ? (user !== null && token !== null) : true;

  return (
    <AuthContext.Provider value={{ user, token, isAuthenticated, isLoading, signIn, signUp, signOut, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
}
