import '@fontsource-variable/public-sans';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from '@tanstack/react-router';
import { queryClient, router } from './router';
import { useCartStore } from './stores/cartStore';
import { useWishlistStore } from './stores/wishlistStore';
import { STORAGE_KEYS } from './utils/storage';
import './index.css';

// Fires only for changes made in another tab: keeps the cart and wishlist in step across tabs.
window.addEventListener('storage', (e) => {
  if (e.key === STORAGE_KEYS.CART) void useCartStore.persist.rehydrate();
  if (e.key === STORAGE_KEYS.WISHLIST) void useWishlistStore.persist.rehydrate();
});

const rootElement = document.getElementById('root');
if (rootElement) {
  createRoot(rootElement).render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </StrictMode>
  );
}
