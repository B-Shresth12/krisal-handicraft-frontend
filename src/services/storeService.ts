/**
 * Store Service: store content, currency, payment methods, reviews and newsletter.
 */

import { apiFetch } from '@/lib/api';
import type { ContentPage, ContentPageSlug, CustomerReview, StoreBootstrap } from '@/types/store';

export interface ReviewsResponse {
  reviews: CustomerReview[];
  source: 'LARAVEL_API';
}

export interface ContentPageResponse {
  page: ContentPage;
  source: 'LARAVEL_API';
}

export interface NewsletterResponse {
  subscribed: boolean;
  message: string;
  source: 'LARAVEL_API';
}

export interface ContactRequest {
  name: string;
  email: string;
  message: string;
}

export interface ContactResponse {
  message: string;
  source: 'LARAVEL_API';
}

export const storeService = {
  getBootstrap(): Promise<StoreBootstrap> {
    return apiFetch('/bootstrap');
  },

  getContentPage(slug: ContentPageSlug): Promise<ContentPageResponse> {
    return apiFetch(`/pages/${slug}`);
  },

  getReviews(options: { featured?: boolean; limit?: number } = {}): Promise<ReviewsResponse> {
    return apiFetch('/reviews', {
      query: { featured: options.featured ? 1 : undefined, limit: options.limit },
    });
  },

  /** Contact form. Throws ApiError 422 with `errors.{name,email,message}`, 429 when throttled. */
  sendContactMessage(request: ContactRequest): Promise<ContactResponse> {
    return apiFetch('/contact', { method: 'POST', json: request });
  },

  subscribeNewsletter(email: string, source: 'home' | 'footer'): Promise<NewsletterResponse> {
    return apiFetch('/newsletter/subscribe', { method: 'POST', json: { email, source } });
  },
};
