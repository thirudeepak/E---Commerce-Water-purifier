import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, UserRole, DealerProfile } from '../types';
import api from '../services/api';
import { auth } from '../firebase/firebase.config';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut
} from 'firebase/auth';

interface DealerRegisterData {
  name: string;
  email: string;
  phone: string;
  password: string;
  business_name: string;
  owner_name: string;
  gst_number?: string;
  business_phone: string;
  business_email: string;
  business_address: string;
  city: string;
  state: string;
  pincode: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  role: UserRole | null;
  dealerProfile: DealerProfile | null;
  isLoading: boolean;
  login: (email: string, pass: string, role?: UserRole) => Promise<User>;
  registerCustomer: (name: string, email: string, pass: string, phone?: string) => Promise<User>;
  registerDealer: (data: DealerRegisterData) => Promise<User>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

function isLiveFirebaseConfigured(): boolean {
  const apiKey = process.env.EXPO_PUBLIC_FIREBASE_API_KEY;
  return Boolean(apiKey && apiKey !== 'MOCK_API_KEY' && apiKey.length > 10);
}

function encodeBase64(str: string): string {
  try {
    if (typeof btoa !== 'undefined') {
      return btoa(unescape(encodeURIComponent(str)));
    }
  } catch (e) {
    // browser or web environment
  }
  // Basic ASCII / Base64 fallback for react-native
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
  let output = '';
  for (let block = 0, charCode, i = 0, map = chars;
       str.charAt(i | 0) || (map = '=', i % 1);
       output += map.charAt(63 & block >> 8 - i % 1 * 8)) {
    charCode = str.charCodeAt(i += 3 / 4);
    if (charCode > 0xFF) {
      throw new Error('Base64 encoding failed: string contains chars out of latin1 range');
    }
    block = block << 8 | charCode;
  }
  return output;
}

function sanitizeEmailOrPhone(val: string): { email: string; phone?: string } {
  const clean = (val || '').trim();
  if (clean.includes('@')) {
    return { email: clean.toLowerCase() };
  }
  const digits = clean.replace(/[^0-9]/g, '');
  return {
    email: `phone_${digits || Date.now()}@aquapure.local`,
    phone: clean
  };
}

function makeDevToken(role: string, emailOrPhone: string, name: string): string {
  const { email, phone } = sanitizeEmailOrPhone(emailOrPhone);
  const safeUid = 'usr_' + email.replace(/[^a-zA-Z0-9]/g, '_');
  const payload = JSON.stringify({ email, name, phone, uid: safeUid, role });
  return `dev_mock_${role.toLowerCase()}_${encodeBase64(payload)}`;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Restore stored session on startup
  useEffect(() => {
    async function loadStoredAuth() {
      try {
        const storedToken = await AsyncStorage.getItem('@auth_token');
        const storedUser = await AsyncStorage.getItem('@auth_user');

        if (storedToken && storedUser) {
          setToken(storedToken);
          setUser(JSON.parse(storedUser));

          // Silently refresh profile from server
          try {
            const res = await api.get('/users/me', {
              headers: { Authorization: `Bearer ${storedToken}` }
            });
            if (res.data?.success) {
              setUser(res.data.data);
              await AsyncStorage.setItem('@auth_user', JSON.stringify(res.data.data));
            }
          } catch {
            // Offline or server temporarily unreachable; continue with cached session
          }
        }
      } catch (e) {
        console.warn('Error loading stored auth session', e);
      } finally {
        setIsLoading(false);
      }
    }

    loadStoredAuth();
  }, []);

  const login = async (identifier: string, pass: string, requestedRole: UserRole = 'CUSTOMER') => {
    setIsLoading(true);
    try {
      const { email, phone } = sanitizeEmailOrPhone(identifier);
      let authToken = '';

      if (isLiveFirebaseConfigured()) {
        try {
          const cred = await signInWithEmailAndPassword(auth, email, pass);
          authToken = await cred.user.getIdToken();
        } catch (fbErr: any) {
          console.warn('Firebase signIn failed, using dev token fallback:', fbErr.message);
          authToken = makeDevToken(requestedRole, email, identifier.split('@')[0] || identifier);
        }
      } else {
        authToken = makeDevToken(requestedRole, email, identifier.split('@')[0] || identifier);
      }

      // Synchronize with backend API
      const res = await api.post(
        '/auth/sync',
        {
          email,
          phone,
          name: identifier.split('@')[0] || identifier,
          role: requestedRole
        },
        {
          headers: { Authorization: `Bearer ${authToken}` }
        }
      );

      const syncedUser = res.data.data;
      setUser(syncedUser);
      setToken(authToken);

      await AsyncStorage.setItem('@auth_token', authToken);
      await AsyncStorage.setItem('@auth_user', JSON.stringify(syncedUser));

      return syncedUser;
    } finally {
      setIsLoading(false);
    }
  };

  const registerCustomer = async (name: string, emailOrPhone: string, pass: string, phoneInput?: string) => {
    setIsLoading(true);
    try {
      const { email, phone } = sanitizeEmailOrPhone(emailOrPhone);
      const effectivePhone = phoneInput?.trim() || phone;
      let authToken = '';

      if (isLiveFirebaseConfigured()) {
        try {
          const cred = await createUserWithEmailAndPassword(auth, email, pass);
          authToken = await cred.user.getIdToken();
        } catch (fbErr: any) {
          if (fbErr.code === 'auth/email-already-in-use') {
            const cred = await signInWithEmailAndPassword(auth, email, pass);
            authToken = await cred.user.getIdToken();
          } else {
            console.warn('Firebase register failed, using dev token fallback:', fbErr.message);
            authToken = makeDevToken('CUSTOMER', email, name);
          }
        }
      } else {
        authToken = makeDevToken('CUSTOMER', email, name);
      }

      const res = await api.post(
        '/auth/sync',
        {
          name: name.trim(),
          email,
          phone: effectivePhone,
          role: 'CUSTOMER'
        },
        {
          headers: { Authorization: `Bearer ${authToken}` }
        }
      );

      const newUser = res.data.data;
      setUser(newUser);
      setToken(authToken);

      await AsyncStorage.setItem('@auth_token', authToken);
      await AsyncStorage.setItem('@auth_user', JSON.stringify(newUser));

      return newUser;
    } finally {
      setIsLoading(false);
    }
  };

  const registerDealer = async (data: DealerRegisterData) => {
    setIsLoading(true);
    try {
      const { email, phone } = sanitizeEmailOrPhone(data.email);
      const effectivePhone = data.phone?.trim() || phone || '';
      let authToken = '';

      if (isLiveFirebaseConfigured()) {
        try {
          const cred = await createUserWithEmailAndPassword(auth, email, data.password);
          authToken = await cred.user.getIdToken();
        } catch (fbErr: any) {
          if (fbErr.code === 'auth/email-already-in-use') {
            const cred = await signInWithEmailAndPassword(auth, email, data.password);
            authToken = await cred.user.getIdToken();
          } else {
            console.warn('Firebase dealer register failed, using dev token fallback:', fbErr.message);
            authToken = makeDevToken('DEALER', email, data.owner_name || data.name);
          }
        }
      } else {
        authToken = makeDevToken('DEALER', email, data.owner_name || data.name);
      }

      const res = await api.post(
        '/auth/sync',
        {
          name: (data.owner_name || data.name).trim(),
          email,
          phone: effectivePhone,
          role: 'DEALER',
          dealer_details: {
            business_name: data.business_name.trim(),
            owner_name: (data.owner_name || data.name).trim(),
            gst_number: data.gst_number ? data.gst_number.trim() : null,
            business_phone: data.business_phone ? data.business_phone.trim() : effectivePhone,
            business_email: data.business_email ? data.business_email.trim().toLowerCase() : email,
            business_address: data.business_address.trim(),
            city: data.city.trim(),
            state: data.state.trim(),
            pincode: data.pincode.trim()
          }
        },
        {
          headers: { Authorization: `Bearer ${authToken}` }
        }
      );

      const newDealer = res.data.data;
      setUser(newDealer);
      setToken(authToken);

      await AsyncStorage.setItem('@auth_token', authToken);
      await AsyncStorage.setItem('@auth_user', JSON.stringify(newDealer));

      return newDealer;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setUser(null);
    setToken(null);
    await AsyncStorage.removeItem('@auth_token');
    await AsyncStorage.removeItem('@auth_user');
    try {
      if (auth.currentUser) {
        await firebaseSignOut(auth);
      }
    } catch {
      // Ignore signOut errors
    }
  };

  const refreshProfile = async () => {
    if (!token) return;
    try {
      const res = await api.get('/users/me');
      if (res.data?.success) {
        setUser(res.data.data);
        await AsyncStorage.setItem('@auth_user', JSON.stringify(res.data.data));
      }
    } catch (e) {
      console.warn('Failed refreshing user profile', e);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        role: user?.role || null,
        dealerProfile: user?.dealer_profile || null,
        isLoading,
        login,
        registerCustomer,
        registerDealer,
        logout,
        refreshProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
