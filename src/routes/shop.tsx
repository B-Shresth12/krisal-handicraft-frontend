import { createFileRoute } from '@tanstack/react-router';
import { productsQueryOptions } from '@/queries/useProductQueries';
import { categoriesQueryOptions } from '@/queries/useCategoryQueries';
import Shop, { type ShopSearchParams } from '@/pages/Shop';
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

export const Route = createFileRoute('/shop')({
  validateSearch: (search: Record<string, unknown>): ShopSearchParams => {
    const result: ShopSearchParams = {};
    const category = parseOptionalString(search.category);
    const sort = parseSort(search.sort);
    const searchStr = parseOptionalString(search.search);
    const minPrice = parseOptionalString(search.minPrice);
    const maxPrice = parseOptionalString(search.maxPrice);
    const minRating = parseOptionalString(search.minRating);
    const inStockOnly = parseInStockOnly(search.inStockOnly);

    if (category) result.category = category;
    if (sort) result.sort = sort;
    if (searchStr) result.search = searchStr;
    if (minPrice) result.minPrice = minPrice;
    if (maxPrice) result.maxPrice = maxPrice;
    if (minRating) result.minRating = minRating;
    if (inStockOnly) result.inStockOnly = true;

    return result;
  },
  loaderDeps: ({ search }) => search,
  loader: ({ context: { queryClient }, deps }) =>
    Promise.all([
      queryClient.ensureQueryData(categoriesQueryOptions()),
      queryClient.ensureQueryData(
        productsQueryOptions({
          category: deps.category || '',
          sort: deps.sort || 'featured',
          search: deps.search || '',
          minPrice: deps.minPrice || '',
          maxPrice: deps.maxPrice || '',
          minRating: deps.minRating || '',
          inStockOnly: Boolean(deps.inStockOnly),
        })
      ),
    ]),
  head: ({ loaderData, match }) => {
    const { search, category } = match.search;
    const name = loaderData?.[0].categories.find((c) => c.slug === category && c.slug !== 'all')?.name;
    const page = search ? `Search: ${search}` : (name ?? 'Shop All Offerings');
    return { meta: [{ title: `${page} | Krisal Handicraft` }] };
  },
  pendingComponent: () => <ListingPageSkeleton />,
  component: Shop,
});
