import type { CurrencyCode } from '../types/store';

/**
 * Currency formatting for Krisal Handicraft.
 * The API sends every amount only in the visitor's currency (NPR for Nepal, USD otherwise,
 * decided server-side by IP). The frontend never converts: it formats what it gets.
 */

export const CURRENCY_USD: CurrencyCode = 'USD';
export const CURRENCY_NPR: CurrencyCode = 'NPR';

export interface FormatCurrencyOptions {
  forceDecimals?: boolean;
  /** Format in this currency instead of the visitor's (e.g. an order placed in another currency). */
  currency?: CurrencyCode;
}

type Amount = number | string | null | undefined;

/** NPR: whole rupees (`NPR 12,150`); USD: `$90.00`. */
export function formatCurrency(amount: Amount, currency: CurrencyCode, forceDecimals = true): string {
  const numeric = Number(amount);
  const value = Number.isNaN(numeric) ? 0 : numeric;

  if (currency === CURRENCY_NPR) {
    return `NPR ${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(Math.round(value))}`;
  }

  const hasDecimals = forceDecimals || Math.round(value * 100) % 100 !== 0;
  const formattedUsd = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: hasDecimals ? 2 : 0,
  }).format(value);

  return `$${formattedUsd}`;
}
