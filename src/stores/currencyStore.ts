import { create } from 'zustand';
import type { CurrencyCode } from '@/types/store';
import { CURRENCY_NPR, CURRENCY_USD, USD_TO_NPR_RATE } from '@/utils/currency';

export type DetectionSource = 'default' | 'ip' | 'manual' | 'fallback';

interface GeoResult {
  countryCode: string;
  countryName: string;
}

const SESSION_OVERRIDE_KEY = 'krisal_currency_override_v1';

function readSessionOverride(): CurrencyCode | null {
  if (typeof window === 'undefined') return null;
  try {
    const saved = window.sessionStorage.getItem(SESSION_OVERRIDE_KEY);
    if (saved === CURRENCY_NPR || saved === CURRENCY_USD) {
      return saved;
    }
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

async function fetchWithTimeout<T>(url: string, timeoutMs = 3500): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    return (await response.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

async function detectVisitorCountryByIp(): Promise<GeoResult | null> {
  const providers: Array<() => Promise<GeoResult>> = [
    async () => {
      const data = await fetchWithTimeout<{ country?: string }>('https://api.country.is/');
      if (data && typeof data.country === 'string') {
        const code = data.country.toUpperCase();
        return {
          countryCode: code,
          countryName: code === 'NP' ? 'Nepal' : code,
        };
      }
      throw new Error('Invalid country.is payload');
    },
    async () => {
      const data = await fetchWithTimeout<{ country_code?: string; country_name?: string }>(
        'https://ipapi.co/json/'
      );
      if (data && typeof data.country_code === 'string') {
        const code = data.country_code.toUpperCase();
        return {
          countryCode: code,
          countryName: data.country_name || code,
        };
      }
      throw new Error('Invalid ipapi payload');
    },
    async () => {
      const data = await fetchWithTimeout<{
        success?: boolean;
        country_code?: string;
        country?: string;
      }>('https://ipwho.is/');
      if (data && data.success !== false && typeof data.country_code === 'string') {
        const code = data.country_code.toUpperCase();
        return {
          countryCode: code,
          countryName: data.country || code,
        };
      }
      throw new Error('Invalid ipwho.is payload');
    },
  ];

  for (const probe of providers) {
    try {
      const result = await probe();
      if (result.countryCode) return result;
    } catch {
      // Try next IP geolocation provider
    }
  }

  return null;
}

export interface CurrencyStoreState {
  currency: CurrencyCode;
  countryCode: string | null;
  countryName: string | null;
  detectionSource: DetectionSource;
  isDetecting: boolean;
  exchangeRate: number;
  hasDetected: boolean;
  setCurrency: (nextCurrency: CurrencyCode) => void;
  toggleCurrency: () => void;
  detectCurrency: () => Promise<void>;
}

const initialOverride = readSessionOverride();

export const useCurrencyStore = create<CurrencyStoreState>((set, get) => ({
  currency: initialOverride ?? CURRENCY_USD,
  countryCode: null,
  countryName: null,
  detectionSource: initialOverride ? 'manual' : 'default',
  isDetecting: true,
  exchangeRate: USD_TO_NPR_RATE,
  hasDetected: false,

  setCurrency: (nextCurrency) => {
    if (nextCurrency !== CURRENCY_NPR && nextCurrency !== CURRENCY_USD) return;
    writeSessionOverride(nextCurrency);
    set({
      currency: nextCurrency,
      detectionSource: 'manual',
    });
  },

  toggleCurrency: () => {
    const next: CurrencyCode = get().currency === CURRENCY_NPR ? CURRENCY_USD : CURRENCY_NPR;
    get().setCurrency(next);
  },

  detectCurrency: async () => {
    if (get().hasDetected) return;
    set({ hasDetected: true, isDetecting: true });

    const savedOverride = readSessionOverride();
    const geo = await detectVisitorCountryByIp();

    if (geo) {
      const currentOverride = readSessionOverride() ?? savedOverride;
      if (currentOverride !== CURRENCY_NPR && currentOverride !== CURRENCY_USD) {
        const detectedCurrency: CurrencyCode =
          geo.countryCode === 'NP' ? CURRENCY_NPR : CURRENCY_USD;
        set({
          countryCode: geo.countryCode,
          countryName: geo.countryName,
          currency: detectedCurrency,
          detectionSource: 'ip',
          isDetecting: false,
        });
      } else {
        set({
          countryCode: geo.countryCode,
          countryName: geo.countryName,
          detectionSource: 'manual',
          isDetecting: false,
        });
      }
      return;
    }

    set({
      detectionSource: savedOverride ? 'manual' : 'fallback',
      isDetecting: false,
    });
  },
}));
