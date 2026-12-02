import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';
import type { CartLine } from '@/types/store';
import { STORAGE_KEYS } from '@/utils/storage';

export interface CartVariantInput {
  color?: string;
  size?: string;
}

export interface CartStoreState {
  cartLines: CartLine[];
  addItem: (productId: string, variant?: CartVariantInput, quantity?: number) => void;
  updateQuantity: (lineId: string, quantity: number) => void;
  removeItem: (lineId: string) => void;
  clearCart: () => void;
}

export function generateCartLineId(productId: string, color = '', size = ''): string {
  const normColor = (color || 'default').toLowerCase().trim();
  const normSize = (size || 'standard').toLowerCase().trim();
  return `${productId}_${normColor}_${normSize}`;
}

/**
 * Keeps localStorage key `aura_premium_cart_v1` in its exact legacy CartLine[] array format
 * so carts saved prior to migration continue to load and persist cleanly.
 */
const legacyCartStorage: StateStorage = {
  getItem: (name) => {
    if (typeof window === 'undefined') return null;
    try {
      const raw = window.localStorage.getItem(name);
      if (!raw) return null;
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return JSON.stringify({ state: { cartLines: parsed }, version: 0 });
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
      const parsed = JSON.parse(value) as { state?: { cartLines?: CartLine[] } };
      const lines = Array.isArray(parsed?.state?.cartLines) ? parsed.state.cartLines : [];
      window.localStorage.setItem(name, JSON.stringify(lines));
    } catch {
      // Ignore storage quota or serialization errors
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

export const useCartStore = create<CartStoreState>()(
  persist(
    (set) => ({
      cartLines: [],
      addItem: (productId, variant = {}, quantity = 1) => {
        set((state) => {
          const color = variant.color || '';
          const size = variant.size || '';
          const lineId = generateCartLineId(productId, color, size);
          const existingIndex = state.cartLines.findIndex((line) => line.lineId === lineId);

          if (existingIndex > -1) {
            const updated = [...state.cartLines];
            const newQty = updated[existingIndex].quantity + quantity;
            updated[existingIndex] = {
              ...updated[existingIndex],
              quantity: Math.max(1, newQty),
            };
            return { cartLines: updated };
          }

          return {
            cartLines: [
              ...state.cartLines,
              {
                lineId,
                productId,
                color,
                size,
                quantity: Math.max(1, quantity),
                addedAt: Date.now(),
              },
            ],
          };
        });
      },
      updateQuantity: (lineId, quantity) => {
        set((state) => {
          if (quantity <= 0) {
            return { cartLines: state.cartLines.filter((line) => line.lineId !== lineId) };
          }
          return {
            cartLines: state.cartLines.map((line) =>
              line.lineId === lineId ? { ...line, quantity: Math.max(1, quantity) } : line
            ),
          };
        });
      },
      removeItem: (lineId) => {
        set((state) => ({
          cartLines: state.cartLines.filter((line) => line.lineId !== lineId),
        }));
      },
      clearCart: () => set({ cartLines: [] }),
    }),
    {
      name: STORAGE_KEYS.CART,
      storage: createJSONStorage(() => legacyCartStorage),
    }
  )
);
