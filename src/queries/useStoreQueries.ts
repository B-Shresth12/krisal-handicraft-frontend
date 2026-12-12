import { queryOptions, useMutation, useQuery, useSuspenseQuery } from '@tanstack/react-query';
import { queryKeys } from '@/queries/queryKeys';
import { storeService, type ContactRequest } from '@/services/storeService';
import type { ContentPageSlug } from '@/types/store';

export function bootstrapQueryOptions() {
  return queryOptions({
    queryKey: queryKeys.store.bootstrap,
    queryFn: () => storeService.getBootstrap(),
    staleTime: 1000 * 60 * 10,
  });
}

/** Store content, currency and payment methods. The root route loader prefetches it. */
export function useBootstrap() {
  return useSuspenseQuery(bootstrapQueryOptions()).data;
}

export function contentPageQueryOptions(slug: ContentPageSlug) {
  return queryOptions({
    queryKey: queryKeys.store.page(slug),
    queryFn: () => storeService.getContentPage(slug),
  });
}

/** An admin-edited page. Its route loader prefetches it. */
export function useContentPage(slug: ContentPageSlug) {
  return useSuspenseQuery(contentPageQueryOptions(slug)).data.page;
}

export function reviewsQueryOptions(featured = false, limit?: number) {
  return queryOptions({
    queryKey: queryKeys.store.reviews(featured, limit),
    queryFn: () => storeService.getReviews({ featured, limit }),
    staleTime: 1000 * 60 * 15,
  });
}

export function useReviewsQuery(featured = false, limit?: number) {
  return useQuery(reviewsQueryOptions(featured, limit));
}

export function useContactMessage() {
  return useMutation({
    mutationFn: (request: ContactRequest) => storeService.sendContactMessage(request),
  });
}

export function useNewsletterSubscription(source: 'home' | 'footer') {
  return useMutation({
    mutationFn: (email: string) => storeService.subscribeNewsletter(email, source),
  });
}
