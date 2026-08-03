import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

// Storage adapter qui évite d'appeler AsyncStorage côté serveur (SSR)
// AsyncStorage utilise `window` en interne, qui n'existe pas pendant le rendu Node.js
const ExpoWebSafeStorage = {
  getItem: (key: string) => {
    if (typeof window === 'undefined') return Promise.resolve(null);
    return AsyncStorage.getItem(key);
  },
  setItem: (key: string, value: string) => {
    if (typeof window === 'undefined') return Promise.resolve();
    return AsyncStorage.setItem(key, value);
  },
  removeItem: (key: string) => {
    if (typeof window === 'undefined') return Promise.resolve();
    return AsyncStorage.removeItem(key);
  },
};

export const supabase = createClient(
  process.env.EXPO_PUBLIC_SUPABASE_URL ?? '',
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '',
  {
    auth: {
      storage: ExpoWebSafeStorage,
      autoRefreshToken: typeof window !== 'undefined',
      persistSession: true,
      detectSessionInUrl: false,
    },
  }
);

// Nécessaire pour qu'Expo Router ne se plaigne pas
export default function DbRoute() { return null; }