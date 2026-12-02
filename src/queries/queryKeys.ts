import type { ProductFiltersState } from '@/types/store';

export const queryKeys = {
  products: {
    all: ['products'] as const,
    lists: () => [...queryKeys.products.all, 'list'] as const,
    list: (filters: ProductFiltersState = {}) => [...queryKeys.products.lists(), filters] as const,
    details: () => [...queryKeys.products.all, 'detail'] as const,
    detail: (id: string | undefined) => [...queryKeys.products.details(), String(id ?? '')] as const,
    related: (id: string | undefined, categorySlug?: string, limit = 4) =>
      [...queryKeys.products.details(), String(id ?? ''), 'related', categorySlug ?? '', limit] as const,
    featured: () => [...queryKeys.products.all, 'featured'] as const,
    bestsellers: () => [...queryKeys.products.all, 'bestsellers'] as const,
  },
  categories: {
    all: ['categories'] as const,
    lists: () => [...queryKeys.categories.all, 'list'] as const,
    details: () => [...queryKeys.categories.all, 'detail'] as const,
    detail: (slug: string | undefined) => [...queryKeys.categories.details(), String(slug ?? '')] as const,
    collection: (slug: string | undefined) =>
      [...queryKeys.categories.all, 'collection', String(slug ?? '')] as const,
  },
  orders: {
    all: ['orders'] as const,
    detail: (id: string | undefined) => [...queryKeys.orders.all, String(id ?? '')] as const,
  },
};
