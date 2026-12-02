import { useCallback } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useCurrencyStore } from '@/stores/currencyStore';
import type { CurrencyCode } from '@/types/store';
import {
  CURRENCY_NPR,
  convertFromUsd,
  convertToUsd,
  formatCurrency,
  type FormatCurrencyOptions,
} from '@/utils/currency';

type Amount = number | string | null | undefined;

export interface CurrencyFacadeValue {
  currency: CurrencyCode;
  isNepal: boolean;
  countryCode: string | null;
  exchangeRate: number;
  setCurrency: (nextCurrency: CurrencyCode) => void;
  toggleCurrency: () => void;
  /** Pass the API's NPR amount as `options.npr` whenever one exists. */
  formatPrice: (usdAmount: Amount, options?: FormatCurrencyOptions) => string;
  toDisplayAmount: (usdAmount: Amount) => number;
  toUsdAmount: (displayAmount: Amount) => number;
}

export function useCurrency(): CurrencyFacadeValue {
  const { currency, countryCode, exchangeRate, setCurrency, toggleCurrency } = useCurrencyStore(
    useShallow((s) => ({
      currency: s.currency,
      countryCode: s.countryCode,
      exchangeRate: s.exchangeRate,
      setCurrency: s.setCurrency,
      toggleCurrency: s.toggleCurrency,
    }))
  );

  const formatPrice = useCallback(
    (usdAmount: Amount, options: FormatCurrencyOptions = {}) =>
      formatCurrency(usdAmount, currency, exchangeRate, options),
    [currency, exchangeRate]
  );

  const toDisplayAmount = useCallback(
    (usdAmount: Amount) => convertFromUsd(usdAmount, currency, exchangeRate),
    [currency, exchangeRate]
  );

  const toUsdAmount = useCallback(
    (displayAmount: Amount) => convertToUsd(displayAmount, currency, exchangeRate),
    [currency, exchangeRate]
  );

  return {
    currency,
    isNepal: currency === CURRENCY_NPR,
    countryCode,
    exchangeRate,
    setCurrency,
    toggleCurrency,
    formatPrice,
    toDisplayAmount,
    toUsdAmount,
  };
}
