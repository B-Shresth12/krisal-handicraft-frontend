import { queryOptions, useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/queries/queryKeys';
import { categoryService } from '@/services/categoryService';

export function collectionQueryOptions(slug: string | undefined) {
  return queryOptions({
    queryKey: queryKeys.categories.collection(slug),
    queryFn: () => categoryService.getCollectionBySlug(slug),
    enabled: Boolean(slug),
    staleTime: 1000 * 60 * 15,
    refetchOnWindowFocus: false,
  });
}

export function useCollectionQuery(slug: string | undefined) {
  return useQuery(collectionQueryOptions(slug));
}
