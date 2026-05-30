import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface ProfileStore {
  name: string;
  setName: (name: string) => void;
}

export const useProfileStore = create<ProfileStore>()(
  persist(
    (set) => ({
      name: '',
      setName: (name) => set({ name }),
    }),
    {
      name: 'spontan_profile_name',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
