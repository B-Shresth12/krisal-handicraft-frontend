import { createFileRoute } from '@tanstack/react-router';
import OrderStatus, { type OrderStatusSearchParams } from '@/pages/OrderStatus';

export const Route = createFileRoute('/order-status')({
  head: () => ({ meta: [{ title: 'Track Your Order | Krisal Handicraft' }] }),
  validateSearch: (search: Record<string, unknown>): OrderStatusSearchParams =>
    typeof search.ref === 'string' && search.ref.trim() ? { ref: search.ref.trim() } : {},
  component: OrderStatus,
});
