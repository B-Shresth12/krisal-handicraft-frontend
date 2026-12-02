import { keepPreviousData, queryOptions, useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/queries/queryKeys';
import { productService } from '@/services/productService';
import type { ProductFiltersState } from '@/types/store';

export function productsQueryOptions(filters: ProductFiltersState = {}) {
  return queryOptions({
    queryKey: queryKeys.products.list(filters),
    queryFn: () => productService.getProducts(filters),
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });
}

export function productQueryOptions(id: string | undefined) {
  return queryOptions({
    queryKey: queryKeys.products.detail(id),
    queryFn: () => productService.getProductById(id),
    enabled: Boolean(id),
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });
}

export function bestsellersQueryOptions(limit = 4) {
  return queryOptions({
    queryKey: queryKeys.products.bestsellers(limit),
    queryFn: () => productService.getBestsellers(limit),
    staleTime: 1000 * 60 * 10,
    refetchOnWindowFocus: false,
  });
}

export function relatedProductsQueryOptions(currentProductId: string, limit = 4) {
  return queryOptions({
    queryKey: queryKeys.products.related(currentProductId, limit),
    queryFn: () => productService.getRelatedProducts(currentProductId, limit),
    enabled: Boolean(currentProductId),
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });
}

export function useProductsQuery(filters: ProductFiltersState = {}) {
  return useQuery(productsQueryOptions(filters));
}

export function useProductQuery(id: string | undefined) {
  return useQuery(productQueryOptions(id));
}

export function useBestsellersQuery(limit = 4) {
  return useQuery(bestsellersQueryOptions(limit));
}

export function useProductsByIdsQuery(ids: string[]) {
  return useQuery({
    queryKey: queryKeys.products.byIds(ids),
    queryFn: () => productService.getProductsByIds(ids),
    enabled: ids.length > 0,
    placeholderData: keepPreviousData,
  });
}

export function useRelatedProductsQuery(currentProductId: string | undefined, limit = 4) {
  return useQuery({
    ...relatedProductsQueryOptions(currentProductId ?? '', limit),
    enabled: Boolean(currentProductId),
  });
}
