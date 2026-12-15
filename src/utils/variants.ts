import type { Product, ProductSize } from '@/types/store';

/** The size a cart line or selection refers to, if the product has sizes. */
export function findSize(product: Product, label: string): ProductSize | undefined {
  return product.sizes?.find((size) => size.label === label);
}

/** Preselect the first size that can be bought, else the first size. */
export function defaultSize(product: Product): ProductSize | undefined {
  return product.sizes?.find((size) => size.stockStatus !== 'out_of_stock') ?? product.sizes?.[0];
}
