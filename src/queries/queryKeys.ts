import type { CartQuoteRequest, ContentPageSlug, ProductFiltersState } from '@/types/store';

export const queryKeys = {
  products: {
    all: ['products'] as const,
    lists: () => [...queryKeys.products.all, 'list'] as const,
    list: (filters: ProductFiltersState = {}) => [...queryKeys.products.lists(), filters] as const,
    details: () => [...queryKeys.products.all, 'detail'] as const,
    detail: (id: string | undefined) => [...queryKeys.products.details(), String(id ?? '')] as const,
    related: (id: string | undefined, limit = 4) =>
      [...queryKeys.products.details(), String(id ?? ''), 'related', limit] as const,
    byIds: (ids: string[]) => [...queryKeys.products.all, 'byIds', ids] as const,
    featured: () => [...queryKeys.products.all, 'featured'] as const,
    bestsellers: (limit = 4) => [...queryKeys.products.all, 'bestsellers', limit] as const,
  },
  categories: {
    all: ['categories'] as const,
    lists: (featuredOnly = false) => [...queryKeys.categories.all, 'list', featuredOnly] as const,
    details: () => [...queryKeys.categories.all, 'detail'] as const,
    detail: (slug: string | undefined) => [...queryKeys.categories.details(), String(slug ?? '')] as const,
    collections: (featuredOnly = false) =>
      [...queryKeys.categories.all, 'collections', featuredOnly] as const,
    collection: (slug: string | undefined) =>
      [...queryKeys.categories.all, 'collection', String(slug ?? '')] as const,
  },
  store: {
    bootstrap: ['store', 'bootstrap'] as const,
    page: (slug: ContentPageSlug) => ['store', 'page', slug] as const,
    reviews: (featured: boolean, limit?: number) => ['store', 'reviews', featured, limit ?? null] as const,
  },
  cart: {
    quote: (request: CartQuoteRequest) => ['cart', 'quote', request] as const,
  },
};
