import { useEffect } from 'react';
import { createRootRouteWithContext, Outlet, type ErrorComponentProps } from '@tanstack/react-router';
import type { QueryClient } from '@tanstack/react-query';
import { AlertCircle } from 'lucide-react';
import { useCurrencyStore } from '@/stores/currencyStore';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import CartDrawer from '@/components/cart/CartDrawer';
import LoadingState from '@/components/common/LoadingState';
import EmptyState from '@/components/common/EmptyState';
import { Toaster } from '@/components/ui/sonner';
import NotFound from '@/pages/NotFound';

export interface RouterContext {
  queryClient: QueryClient;
}

function RootLayout() {
  useEffect(() => {
    void useCurrencyStore.getState().detectCurrency();
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
      <Toaster />
    </div>
  );
}

function RootPending() {
  return (
    <div className="container py-16 px-6 max-md:px-4">
      <LoadingState count={4} />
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
  component: RootLayout,
  notFoundComponent: NotFound,
  pendingComponent: RootPending,
  errorComponent: RootError,
});
