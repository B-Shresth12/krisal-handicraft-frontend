import { createFileRoute } from '@tanstack/react-router';
import { collectionQueryOptions } from '@/queries/useCategoryQueries';
import { productsQueryOptions } from '@/queries/useProductQueries';
import Collection, { type CollectionSearchParams } from '@/pages/Collection';
import { ListingPageSkeleton } from '@/components/common/LoadingState';
import type { ProductSortOption } from '@/types/store';

const VALID_SORTS = new Set<ProductSortOption>([
  'featured',
  'newest',
  'bestseller',
  'price_asc',
  'price_desc',
  'rating',
]);

function parseOptionalString(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function parseSort(value: unknown): ProductSortOption | undefined {
  if (typeof value === 'string' && VALID_SORTS.has(value as ProductSortOption)) {
    return value as ProductSortOption;
  }
  return undefined;
}

function parseInStockOnly(value: unknown): boolean | undefined {
  if (value === true || value === 'true') return true;
  return undefined;
}

export const Route = createFileRoute('/collections/$slug')({
  validateSearch: (search: Record<string, unknown>): CollectionSearchParams => {
    const result: CollectionSearchParams = {};
    const sort = parseSort(search.sort);
    const minPrice = parseOptionalString(search.minPrice);
    const maxPrice = parseOptionalString(search.maxPrice);
    const minRating = parseOptionalString(search.minRating);
    const inStockOnly = parseInStockOnly(search.inStockOnly);

    if (sort) result.sort = sort;
    if (minPrice) result.minPrice = minPrice;
    if (maxPrice) result.maxPrice = maxPrice;
    if (minRating) result.minRating = minRating;
    if (inStockOnly) result.inStockOnly = true;

    return result;
  },
  loaderDeps: ({ search }) => search,
  loader: ({ context: { queryClient }, params: { slug }, deps }) =>
    Promise.all([
      queryClient.ensureQueryData(collectionQueryOptions(slug)),
      queryClient.ensureQueryData(
        productsQueryOptions({
          collection: slug,
          sort: deps.sort || 'featured',
          minPrice: deps.minPrice || '',
          maxPrice: deps.maxPrice || '',
          minRating: deps.minRating || '',
          inStockOnly: Boolean(deps.inStockOnly),
        })
      ),
    ]),
  head: ({ loaderData }) => ({
    meta: [{ title: `${loaderData?.[0].collection?.name ?? 'Collection'} | Krisal Handicraft` }],
  }),
  pendingComponent: () => <ListingPageSkeleton />,
  component: Collection,
});
