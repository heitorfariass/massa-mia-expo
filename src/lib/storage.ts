import AsyncStorage from '@react-native-async-storage/async-storage';
import { createJSONStorage, type StateStorage } from 'zustand/middleware';

const vazio: StateStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
};

const emServidor = typeof window === 'undefined';

export const storage = createJSONStorage(() => (emServidor ? vazio : AsyncStorage));
