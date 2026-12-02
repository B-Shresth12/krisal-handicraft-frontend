/**
 * Store Service: store content, currency, shipping/payment methods, reviews and newsletter.
 */

import { apiFetch } from '@/lib/api';
import type { CustomerReview, ShippingMethod, StoreBootstrap } from '@/types/store';

export interface ReviewsResponse {
  reviews: CustomerReview[];
  source: 'LARAVEL_API';
}

export interface ShippingMethodsResponse {
  methods: ShippingMethod[];
  source: 'LARAVEL_API';
}

export interface NewsletterResponse {
  subscribed: boolean;
  message: string;
  source: 'LARAVEL_API';
}

export const storeService = {
  getBootstrap(): Promise<StoreBootstrap> {
    return apiFetch('/bootstrap');
  },

  /** `country` is a name or ISO-2 code; the API falls back to the worldwide zone. */
  getShippingMethods(country: string): Promise<ShippingMethodsResponse> {
    return apiFetch('/shipping/methods', { query: { country } });
  },

  getReviews(options: { featured?: boolean; limit?: number } = {}): Promise<ReviewsResponse> {
    return apiFetch('/reviews', {
      query: { featured: options.featured ? 1 : undefined, limit: options.limit },
    });
  },

  subscribeNewsletter(email: string, source: 'home' | 'footer'): Promise<NewsletterResponse> {
    return apiFetch('/newsletter/subscribe', { method: 'POST', json: { email, source } });
  },
};
