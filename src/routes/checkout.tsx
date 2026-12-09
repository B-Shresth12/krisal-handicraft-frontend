import { createFileRoute } from '@tanstack/react-router';
import Checkout from '@/pages/Checkout';

export const Route = createFileRoute('/checkout')({
  head: () => ({ meta: [{ title: 'Checkout | Krisal Handicraft' }] }),
  component: Checkout,
});
