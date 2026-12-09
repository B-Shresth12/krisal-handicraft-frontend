/**
 * Product Service: catalog listing, product details and curated subsets from the Laravel API.
 */

import { apiFetch } from '@/lib/api';
import type { Product, ProductFiltersState } from '@/types/store';

export interface ProductListResponse {
  products: Product[];
  total: number;
  source: 'LARAVEL_API';
}

export interface SingleProductResponse {
  product: Product | null;
  source: 'LARAVEL_API';
}

export interface ProductSubsetResponse {
  products: Product[];
  source: 'LARAVEL_API';
}

export const productService = {
  /** Filters map 1:1 onto `GET /products` query params; empty values are dropped. */
  getProducts(filters: ProductFiltersState = {}): Promise<ProductListResponse> {
    return apiFetch('/products', {
      query: {
        category: filters.category,
        collection: filters.collection,
        search: filters.search?.trim(),
        minPrice: filters.minPrice,
        maxPrice: filters.maxPrice,
        minRating: filters.minRating,
        inStockOnly: filters.inStockOnly,
        sort: filters.sort,
        limit: filters.limit,
      },
    });
  },

  /** Returned in the requested order; unknown or inactive ids are skipped. */
  getProductsByIds(ids: string[]): Promise<ProductListResponse> {
    return apiFetch('/products', { query: { ids: ids.join(',') } });
  },

  getProductById(idOrSlug: string | undefined): Promise<SingleProductResponse> {
    if (!idOrSlug) return Promise.resolve({ product: null, source: 'LARAVEL_API' });
    return apiFetch(`/products/${encodeURIComponent(idOrSlug)}`, { allowNotFound: true });
  },

  getFeaturedProducts(limit = 4): Promise<ProductSubsetResponse> {
    return apiFetch('/products/featured', { query: { limit } });
  },

  getBestsellers(limit = 4): Promise<ProductSubsetResponse> {
    return apiFetch('/products/bestsellers', { query: { limit } });
  },

  getNewArrivals(limit = 4): Promise<ProductSubsetResponse> {
    return apiFetch('/products/new-arrivals', { query: { limit } });
  },

  /** Same category first, then any other product; never the current one. */
  getRelatedProducts(currentProductId: string, limit = 4): Promise<ProductSubsetResponse> {
    return apiFetch(`/products/${encodeURIComponent(currentProductId)}/related`, {
      query: { limit },
      allowNotFound: true,
    });
  },
};
