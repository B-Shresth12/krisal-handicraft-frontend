import { useCallback } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useCurrencyStore } from '@/stores/currencyStore';
import type { CurrencyCode } from '@/types/store';
import { CURRENCY_NPR, formatCurrency, type FormatCurrencyOptions } from '@/utils/currency';

type Amount = number | string | null | undefined;

export interface CurrencyFacadeValue {
  currency: CurrencyCode;
  isNepal: boolean;
  countryCode: string | null;
  /** Formats an API amount (already in the visitor's currency); nothing is converted. */
  formatPrice: (amount: Amount, options?: FormatCurrencyOptions) => string;
}

export function useCurrency(): CurrencyFacadeValue {
  const { currency, countryCode } = useCurrencyStore(
    useShallow((s) => ({ currency: s.currency, countryCode: s.countryCode }))
  );

  const formatPrice = useCallback(
    (amount: Amount, options: FormatCurrencyOptions = {}) =>
      formatCurrency(amount, options.currency ?? currency, options.forceDecimals),
    [currency]
  );

  return { currency, isNepal: currency === CURRENCY_NPR, countryCode, formatPrice };
}
