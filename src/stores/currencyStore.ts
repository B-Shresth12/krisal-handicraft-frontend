import { create } from 'zustand';
import type { CurrencyCode, ServerCurrency } from '@/types/store';
import { CURRENCY_USD } from '@/utils/currency';

export interface CurrencyStoreState {
  currency: CurrencyCode;
  /**
   * Apply `/bootstrap` currency info: NPR for Nepal, USD for everyone else (and when undetected).
   * The root loader calls this before the first render, so prices never flash in the wrong currency.
   */
  applyServerCurrency: (server: ServerCurrency) => void;
}

export const useCurrencyStore = create<CurrencyStoreState>((set) => ({
  currency: CURRENCY_USD,

  applyServerCurrency: (server) => set({ currency: server.suggested }),
}));
