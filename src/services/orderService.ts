/**
 * Order Service: server-side cart pricing and order placement.
 * All money math (coupons, NPR overrides) happens in the API,
 * so Cart and Checkout always agree with what the order will actually charge.
 */

import { apiFetch } from '@/lib/api';
import type { CartQuote, CartQuoteRequest, Order, OrderRequest } from '@/types/store';

export interface CartQuoteResponse extends CartQuote {
  source: 'LARAVEL_API';
}

export interface SubmitOrderResponse {
  success: boolean;
  order: Order;
  source: 'LARAVEL_API';
}

export const orderService = {
  /** Stateless pricing for the browser cart. An invalid coupon is still a 200 with `couponError`. */
  quoteCart(request: CartQuoteRequest): Promise<CartQuoteResponse> {
    return apiFetch('/cart/quote', { method: 'POST', json: request });
  },

  /**
   * Reuse the same `idempotencyKey` when retrying one checkout attempt:
   * a replay returns the original order instead of creating a second one.
   * Throws ApiError: 422 (`errors` per dot-path field), 409 (`issues` per cart line), 429.
   */
  submitOrder(request: OrderRequest, idempotencyKey: string): Promise<SubmitOrderResponse> {
    return apiFetch('/orders', {
      method: 'POST',
      json: request,
      headers: { 'Idempotency-Key': idempotencyKey },
    });
  },

  /** Guest order lookup. Unknown reference or wrong email both throw ApiError 404. */
  lookupOrder(reference: string, email: string): Promise<SubmitOrderResponse> {
    return apiFetch(`/orders/${encodeURIComponent(reference)}`, { query: { email } });
  },
};
