import { createFileRoute } from '@tanstack/react-router';
import { bestsellersQueryOptions, productsQueryOptions } from '@/queries/useProductQueries';
import { collectionsQueryOptions } from '@/queries/useCategoryQueries';
import { reviewsQueryOptions } from '@/queries/useStoreQueries';
import Home, { NEWEST_FILTERS } from '@/pages/Home';

export const Route = createFileRoute('/')({
  loader: ({ context: { queryClient } }) =>
    Promise.all([
      queryClient.ensureQueryData(bestsellersQueryOptions(4)),
      queryClient.ensureQueryData(productsQueryOptions(NEWEST_FILTERS)),
      queryClient.ensureQueryData(collectionsQueryOptions(true)),
      queryClient.ensureQueryData(reviewsQueryOptions(true, 3)),
    ]),
  component: Home,
});
