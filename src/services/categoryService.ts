/**
 * Category & Collections Service, backed by the Laravel API.
 */

import { apiFetch } from '@/lib/api';
import type { CategoryItem, CollectionItem } from '@/types/store';

export interface CategoriesResponse {
  /** `all` is always first. */
  categories: CategoryItem[];
  source: 'LARAVEL_API';
}

export interface CollectionsResponse {
  collections: CollectionItem[];
  source: 'LARAVEL_API';
}

export interface CollectionResponse {
  collection: CollectionItem | null;
  source: 'LARAVEL_API';
}

export const categoryService = {
  getCategories(): Promise<CategoriesResponse> {
    return apiFetch('/categories');
  },

  getCollections(featuredOnly = false): Promise<CollectionsResponse> {
    return apiFetch('/collections', { query: { featured: featuredOnly ? 1 : undefined } });
  },

  getCollectionBySlug(slug: string | undefined): Promise<CollectionResponse> {
    if (!slug) return Promise.resolve({ collection: null, source: 'LARAVEL_API' });
    return apiFetch(`/collections/${encodeURIComponent(slug)}`, { allowNotFound: true });
  },
};
