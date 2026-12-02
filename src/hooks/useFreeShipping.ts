import { useBootstrap } from '@/queries/useStoreQueries';
import { useCurrency } from '@/hooks/useCurrency';

/** Formatted free-shipping threshold of the standard method (e.g. "$100"), or '' when none is configured. */
export function useFreeShippingThreshold(): string {
  const { shippingMethods } = useBootstrap();
  const { formatPrice } = useCurrency();

  const method = shippingMethods.find((m) => m.id === 'standard') ?? shippingMethods[0];
  if (!method?.freeThreshold) return '';
  return formatPrice(method.freeThreshold, { npr: method.freeThresholdNpr, forceDecimals: false });
}
