import { useCallback } from 'react';
import { useCurrencyStore } from '@/stores/currencyStore';
import type { CurrencyCode } from '@/types/store';
import { formatCurrency, type FormatCurrencyOptions } from '@/utils/currency';

type Amount = number | string | null | undefined;

export interface CurrencyFacadeValue {
  currency: CurrencyCode;
  /** Formats an API amount (already in the visitor's currency); nothing is converted. */
  formatPrice: (amount: Amount, options?: FormatCurrencyOptions) => string;
}

export function useCurrency(): CurrencyFacadeValue {
  const currency = useCurrencyStore((s) => s.currency);

  const formatPrice = useCallback(
    (amount: Amount, options: FormatCurrencyOptions = {}) =>
      formatCurrency(amount, options.currency ?? currency, options.forceDecimals),
    [currency]
  );

  return { currency, formatPrice };
}
