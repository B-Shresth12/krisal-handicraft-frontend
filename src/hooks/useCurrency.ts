import { useCallback } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useCurrencyStore, type DetectionSource } from '@/stores/currencyStore';
import type { CurrencyCode } from '@/types/store';
import {
  CURRENCY_NPR,
  formatPrice as formatPriceUtil,
  toDisplayAmount as toDisplayAmountUtil,
  toUsdAmount as toUsdAmountUtil,
  type FormatCurrencyOptions,
} from '@/utils/currency';

export interface CurrencyFacadeValue {
  currency: CurrencyCode;
  isNepal: boolean;
  countryCode: string | null;
  countryName: string | null;
  detectionSource: DetectionSource;
  isDetecting: boolean;
  exchangeRate: number;
  setCurrency: (nextCurrency: CurrencyCode) => void;
  toggleCurrency: () => void;
  formatPrice: (
    usdAmount: number | string | null | undefined,
    options?: FormatCurrencyOptions
  ) => string;
  toDisplayAmount: (usdAmount: number | string | null | undefined) => number;
  toUsdAmount: (displayAmount: number | string | null | undefined) => number;
}

export function useCurrency(): CurrencyFacadeValue {
  const {
    currency,
    countryCode,
    countryName,
    detectionSource,
    isDetecting,
    exchangeRate,
    setCurrency,
    toggleCurrency,
  } = useCurrencyStore(
    useShallow((s) => ({
      currency: s.currency,
      countryCode: s.countryCode,
      countryName: s.countryName,
      detectionSource: s.detectionSource,
      isDetecting: s.isDetecting,
      exchangeRate: s.exchangeRate,
      setCurrency: s.setCurrency,
      toggleCurrency: s.toggleCurrency,
    }))
  );

  const formatPrice = useCallback(
    (usdAmount: number | string | null | undefined, options: FormatCurrencyOptions = {}) =>
      formatPriceUtil(usdAmount, currency, options),
    [currency]
  );

  const toDisplayAmount = useCallback(
    (usdAmount: number | string | null | undefined) => toDisplayAmountUtil(usdAmount, currency),
    [currency]
  );

  const toUsdAmount = useCallback(
    (displayAmount: number | string | null | undefined) => toUsdAmountUtil(displayAmount, currency),
    [currency]
  );

  return {
    currency,
    isNepal: currency === CURRENCY_NPR,
    countryCode,
    countryName,
    detectionSource,
    isDetecting,
    exchangeRate,
    setCurrency,
    toggleCurrency,
    formatPrice,
    toDisplayAmount,
    toUsdAmount,
  };
}
