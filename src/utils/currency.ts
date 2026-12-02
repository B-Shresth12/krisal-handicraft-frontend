import type { CurrencyCode } from '../types/store';

/**
 * Currency formatting for Krisal Handicraft.
 * Catalog amounts are USD. The API also sends whole-rupee NPR amounts (`priceNpr`, `totalsNpr`, ...)
 * that include admin NPR overrides: pass them as `npr` instead of converting client-side.
 * The USD→NPR rate comes from `/bootstrap` (`currency.usdToNprRate`).
 */

export const CURRENCY_USD: CurrencyCode = 'USD';
export const CURRENCY_NPR: CurrencyCode = 'NPR';
/** Used only until `/bootstrap` delivers the store's configured rate. */
export const DEFAULT_USD_TO_NPR_RATE = 135;

export interface FormatCurrencyOptions {
  forceDecimals?: boolean;
  /** Server-computed NPR amount, shown as-is when the display currency is NPR. */
  npr?: number | null;
}

type Amount = number | string | null | undefined;

export function convertFromUsd(usdAmount: Amount, currency: CurrencyCode, rate: number): number {
  const numeric = Number(usdAmount);
  if (Number.isNaN(numeric)) return 0;
  if (currency === CURRENCY_NPR) return Math.round(numeric * rate);
  return Number(numeric.toFixed(2));
}

export function convertToUsd(displayAmount: Amount, currency: CurrencyCode, rate: number): number {
  const numeric = Number(displayAmount);
  if (Number.isNaN(numeric)) return 0;
  if (currency === CURRENCY_NPR) return Number((numeric / rate).toFixed(2));
  return Number(numeric.toFixed(2));
}

/** Format a USD amount (or its server NPR equivalent) in the display currency. */
export function formatCurrency(
  usdAmount: Amount,
  currency: CurrencyCode,
  rate: number,
  options: FormatCurrencyOptions = {}
): string {
  const { forceDecimals = true, npr } = options;
  const numeric = Number(usdAmount);

  if (currency === CURRENCY_NPR) {
    const nprAmount =
      typeof npr === 'number' ? Math.round(npr) : Number.isNaN(numeric) ? 0 : Math.round(numeric * rate);
    return `NPR ${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(nprAmount)}`;
  }

  if (Number.isNaN(numeric)) return '$0.00';
  const hasDecimals = forceDecimals || Math.round(numeric * 100) % 100 !== 0;
  const formattedUsd = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: hasDecimals ? 2 : 0,
  }).format(numeric);

  return `$${formattedUsd}`;
}
