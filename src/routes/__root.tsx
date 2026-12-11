import {
  createRootRouteWithContext,
  HeadContent,
  Outlet,
  useRouterState,
  type ErrorComponentProps,
} from '@tanstack/react-router';
import type { QueryClient } from '@tanstack/react-query';
import { AlertCircle } from 'lucide-react';
import { useCurrencyStore } from '@/stores/currencyStore';
import { bootstrapQueryOptions } from '@/queries/useStoreQueries';
import { categoriesQueryOptions } from '@/queries/useCategoryQueries';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import CartDrawer from '@/components/cart/CartDrawer';
import { RouteSkeleton } from '@/components/common/LoadingState';
import EmptyState from '@/components/common/EmptyState';
import BrandLogo from '@/components/common/BrandLogo';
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
      <HeadContent />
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

/** First-load shell: header bar and page skeleton while /bootstrap and the page's data load. */
function RootPending() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <div className="min-h-screen bg-background">
      <div className="h-[var(--header-height)] border-b border-border flex items-center container">
        <BrandLogo size="md" />
      </div>
      <RouteSkeleton pathname={pathname} />
    </div>
  );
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
  // Default title; child routes override it (the deepest match wins).
  head: () => ({
    meta: [{ title: 'Krisal Handicraft | Handmade Himalayan Singing Bowls & Gongs' }],
  }),
  // Store content, currency and payment methods; every page depends on it.
  loader: async ({ context: { queryClient } }) => {
    // Categories feed the header nav; load them with bootstrap so the menu renders complete.
    const [bootstrap] = await Promise.all([
      queryClient.ensureQueryData(bootstrapQueryOptions()),
      queryClient.ensureQueryData(categoriesQueryOptions(true)),
    ]);
    useCurrencyStore.getState().applyServerCurrency(bootstrap.currency);
  },
  // Run once per app load (components re-read bootstrap through its query), so the
  // skeleton can show immediately on a direct load without flashing on navigation.
  staleTime: Infinity,
  pendingMs: 0,
  component: RootLayout,
  notFoundComponent: NotFound,
  pendingComponent: RootPending,
  errorComponent: RootError,
});
