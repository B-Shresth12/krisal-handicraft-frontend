import { createFileRoute } from '@tanstack/react-router';
import { bestsellersQueryOptions, productsQueryOptions } from '@/queries/useProductQueries';
import Home from '@/pages/Home';

export const Route = createFileRoute('/')({
  loader: ({ context: { queryClient } }) =>
    Promise.all([
      queryClient.ensureQueryData(bestsellersQueryOptions(4)),
      queryClient.ensureQueryData(productsQueryOptions({ sort: 'newest' })),
    ]),
  component: Home,
});
