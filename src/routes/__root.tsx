import {
  createRootRouteWithContext,
  Outlet,
  useRouterState,
  type ErrorComponentProps,
} from '@tanstack/react-router';
import type { QueryClient } from '@tanstack/react-query';
import { AlertCircle } from 'lucide-react';
import { useCurrencyStore } from '@/stores/currencyStore';
import { bootstrapQueryOptions } from '@/queries/useStoreQueries';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import CartDrawer from '@/components/cart/CartDrawer';
import { ListingPageSkeleton } from '@/components/common/LoadingState';
import EmptyState from '@/components/common/EmptyState';
import { Toaster } from '@/components/ui/sonner';
import NotFound from '@/pages/NotFound';

export interface RouterContext {
  queryClient: QueryClient;
}

function RootLayout() {
  // Checkout renders its own minimal header and footer (no promo bar, search or nav).
  const isCheckout = useRouterState({ select: (state) => state.location.pathname === '/checkout' });

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      {!isCheckout && <Header />}
      <main className="flex-1">
        <Outlet />
      </main>
      {!isCheckout && <Footer />}
      <CartDrawer />
      <Toaster />
    </div>
  );
}

function RootPending() {
  return <ListingPageSkeleton withFilters={false} />;
}

function RootError({ error }: ErrorComponentProps) {
  const message =
    error instanceof Error && error.message
      ? error.message
      : 'An unexpected error occurred while loading this page.';

  return (
    <div className="container py-20 px-6 max-md:px-4">
      <EmptyState
        icon={AlertCircle}
        title="Unable to Load Page"
        description={message}
        actionLabel="Return Home"
        actionTo="/"
      />
    </div>
  );
}

export const Route = createRootRouteWithContext<RouterContext>()({
  // Store content, currency and shipping/payment methods; every page depends on it.
  loader: async ({ context: { queryClient } }) => {
    const bootstrap = await queryClient.ensureQueryData(bootstrapQueryOptions());
    useCurrencyStore.getState().applyServerCurrency(bootstrap.currency);
  },
  component: RootLayout,
  notFoundComponent: NotFound,
  pendingComponent: RootPending,
  errorComponent: RootError,
});
