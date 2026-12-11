import { queryOptions, useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/queries/queryKeys';
import { categoryService } from '@/services/categoryService';

export function categoriesQueryOptions(featuredOnly = false) {
  return queryOptions({
    queryKey: queryKeys.categories.lists(featuredOnly),
    queryFn: () => categoryService.getCategories(featuredOnly),
    staleTime: 1000 * 60 * 15,
  });
}

export function collectionsQueryOptions(featuredOnly = false) {
  return queryOptions({
    queryKey: queryKeys.categories.collections(featuredOnly),
    queryFn: () => categoryService.getCollections(featuredOnly),
    staleTime: 1000 * 60 * 15,
  });
}

export function collectionQueryOptions(slug: string | undefined) {
  return queryOptions({
    queryKey: queryKeys.categories.collection(slug),
    queryFn: () => categoryService.getCollectionBySlug(slug),
    enabled: Boolean(slug),
    staleTime: 1000 * 60 * 15,
    refetchOnWindowFocus: false,
  });
}

export function useCategoriesQuery(featuredOnly = false) {
  return useQuery(categoriesQueryOptions(featuredOnly));
}

export function useCollectionsQuery(featuredOnly = false) {
  return useQuery(collectionsQueryOptions(featuredOnly));
}

export function useCollectionQuery(slug: string | undefined) {
  return useQuery(collectionQueryOptions(slug));
}
