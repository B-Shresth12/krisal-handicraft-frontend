import { create } from 'zustand';
import type { CurrencyCode, ServerCurrency } from '@/types/store';
import { CURRENCY_NPR, CURRENCY_USD, DEFAULT_USD_TO_NPR_RATE } from '@/utils/currency';

const SESSION_OVERRIDE_KEY = 'krisal_currency_override_v1';

function readSessionOverride(): CurrencyCode | null {
  if (typeof window === 'undefined') return null;
  try {
    const saved = window.sessionStorage.getItem(SESSION_OVERRIDE_KEY);
    if (saved === CURRENCY_NPR || saved === CURRENCY_USD) return saved;
  } catch {
    // Ignore sessionStorage read errors
  }
  return null;
}

function writeSessionOverride(nextCurrency: CurrencyCode): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(SESSION_OVERRIDE_KEY, nextCurrency);
  } catch {
    // Ignore sessionStorage write errors
  }
}

export interface CurrencyStoreState {
  currency: CurrencyCode;
  /** ISO-2 country detected by the API (Cloudflare `CF-IPCountry`), if any. */
  countryCode: string | null;
  exchangeRate: number;
  setCurrency: (nextCurrency: CurrencyCode) => void;
  toggleCurrency: () => void;
  /** Apply `/bootstrap` currency info; a manual choice made this session wins over the suggestion. */
  applyServerCurrency: (server: ServerCurrency) => void;
}

export const useCurrencyStore = create<CurrencyStoreState>((set, get) => ({
  currency: readSessionOverride() ?? CURRENCY_USD,
  countryCode: null,
  exchangeRate: DEFAULT_USD_TO_NPR_RATE,

  setCurrency: (nextCurrency) => {
    if (nextCurrency !== CURRENCY_NPR && nextCurrency !== CURRENCY_USD) return;
    writeSessionOverride(nextCurrency);
    set({ currency: nextCurrency });
  },

  toggleCurrency: () => {
    get().setCurrency(get().currency === CURRENCY_NPR ? CURRENCY_USD : CURRENCY_NPR);
  },

  applyServerCurrency: (server) => {
    set({
      countryCode: server.detectedCountry,
      exchangeRate: server.usdToNprRate || DEFAULT_USD_TO_NPR_RATE,
      currency: readSessionOverride() ?? server.suggested,
    });
  },
}));
