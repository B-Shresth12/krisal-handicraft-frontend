import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';
import { STORAGE_KEYS } from '@/utils/storage';

export interface WishlistStoreState {
  wishlistIds: string[];
  toggle: (productId: string) => void;
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  clear: () => void;
  clearWishlist: () => void;
}

const legacyWishlistStorage: StateStorage = {
  getItem: (name) => {
    if (typeof window === 'undefined') return null;
    try {
      const raw = window.localStorage.getItem(name);
      if (!raw) return null;
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return JSON.stringify({ state: { wishlistIds: parsed }, version: 0 });
      }
      if (parsed && typeof parsed === 'object' && 'state' in parsed) {
        return raw;
      }
      return null;
    } catch {
      return null;
    }
  },
  setItem: (name, value) => {
    if (typeof window === 'undefined') return;
    try {
      const parsed = JSON.parse(value) as { state?: { wishlistIds?: string[] } };
      const ids = Array.isArray(parsed?.state?.wishlistIds) ? parsed.state.wishlistIds : [];
      window.localStorage.setItem(name, JSON.stringify(ids));
    } catch {
      // Ignore storage errors
    }
  },
  removeItem: (name) => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.removeItem(name);
    } catch {
      // Ignore storage errors
    }
  },
};

export const useWishlistStore = create<WishlistStoreState>()(
  persist(
    (set, get) => ({
      wishlistIds: [],
      toggle: (productId) => {
        set((state) => {
          if (state.wishlistIds.includes(productId)) {
            return { wishlistIds: state.wishlistIds.filter((id) => id !== productId) };
          }
          return { wishlistIds: [...state.wishlistIds, productId] };
        });
      },
      toggleWishlist: (productId) => get().toggle(productId),
      isInWishlist: (productId) => get().wishlistIds.includes(productId),
      clear: () => set({ wishlistIds: [] }),
      clearWishlist: () => set({ wishlistIds: [] }),
    }),
    {
      name: STORAGE_KEYS.WISHLIST,
      storage: createJSONStorage(() => legacyWishlistStorage),
    }
  )
);
