import { QueryClient } from '@tanstack/react-query';
import { createRouter } from '@tanstack/react-router';
import { routeTree } from './routeTree.gen';
import { ListingPageSkeleton } from '@/components/common/LoadingState';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

export const router = createRouter({
  routeTree,
  context: {
    queryClient,
  },
  scrollRestoration: true,
  defaultPreload: 'intent',
  defaultPreloadStaleTime: 0,
  // Shown when a route loader is slow (after pendingMs); routes with their own shape override it.
  defaultPendingComponent: () => <ListingPageSkeleton withFilters={false} />,
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
