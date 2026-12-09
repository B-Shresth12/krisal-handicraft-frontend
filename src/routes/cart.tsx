import { createFileRoute } from '@tanstack/react-router';
import Cart from '@/pages/Cart';

export const Route = createFileRoute('/cart')({
  head: () => ({ meta: [{ title: 'Your Bag | Krisal Handicraft' }] }),
  component: Cart,
});
