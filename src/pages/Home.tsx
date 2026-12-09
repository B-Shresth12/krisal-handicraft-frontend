import * as React from 'react';
import { useState } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { ArrowRight, Truck, ShieldCheck, Music, Star, Sparkles } from 'lucide-react';
import { useBestsellersQuery, useProductsQuery } from '@/queries/useProductQueries';
import { useCollectionsQuery } from '@/queries/useCategoryQueries';
import { useBootstrap, useNewsletterSubscription, useReviewsQuery } from '@/queries/useStoreQueries';
import { apiErrorMessage } from '@/lib/api';
import heroSingingBowlImg from '@/assets/images/hero_singing_bowl_1794811478741.jpg';
import ProductGrid from '@/components/product/ProductGrid';
import Button from '@/components/common/Button';
import LoadingState, {
  CollectionTilesSkeleton,
  ReviewCardsSkeleton,
} from '@/components/common/LoadingState';
import { Input } from '@/components/ui/input';
import { FieldError } from '@/components/ui/field';
import { useToast } from '@/hooks/useToast';
import { validateNewsletterEmail } from '@/lib/validation';

/** Shared with the route loader so both hit the same cache entry. */
export const NEWEST_FILTERS = { sort: 'newest', limit: 4 } as const;

export default function Home() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const { data: bestRes, isLoading: bestLoading } = useBestsellersQuery(4);
  const { data: newestRes, isLoading: newestLoading } = useProductsQuery(NEWEST_FILTERS);

  const { store } = useBootstrap();
  const collectionsQuery = useCollectionsQuery(true);
  const reviewsQuery = useReviewsQuery(true, 3);
  const collections = collectionsQuery.data?.collections ?? [];
  const reviews = reviewsQuery.data?.reviews ?? [];
  const newsletter = useNewsletterSubscription('home');

  const bestsellers = bestRes?.products ?? [];
  const featuredProducts = newestRes?.products ?? [];

  const [newsEmail, setNewsEmail] = useState('');
  const [newsSuccess, setNewsSuccess] = useState(false);
  const [newsError, setNewsError] = useState('');

  const handleNewsletterSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validationError = validateNewsletterEmail(newsEmail);
    if (validationError) {
      setNewsError('Please provide a valid email address.');
      return;
    }
    setNewsError('');
    newsletter.mutate(newsEmail.trim(), {
      onSuccess: (res) => {
        setNewsSuccess(true);
        showToast(res.message);
        setNewsEmail('');
      },
      onError: (err) => setNewsError(apiErrorMessage(err, 'email')),
    });
  };

  return (
    <div>
      {/* 1. Hero Showcase Section */}
      <section
        className="relative min-h-[540px] flex items-center justify-center overflow-hidden border-b border-border bg-secondary"
        aria-label="Welcome Showcase"
      >
        <img
          src={store.brandAssets.heroImage || heroSingingBowlImg}
          alt="Handcrafted Nepalese hammered bronze singing bowls arranged on stone with wooden mallets"
          className="absolute inset-0 w-full h-full object-cover object-center z-[1]"
          loading="eager"
        />
        <div
          className="absolute inset-0 z-[2] bg-gradient-to-b from-white/30 via-white/75 to-white/[0.98]"
          aria-hidden="true"
        />

        <div className="relative z-[3] max-w-[680px] text-center py-11 px-4">
          <div className="text-[0.75rem] tracking-[0.14em] uppercase text-accent-text mb-1 font-bold">
            {store.hero.kicker}
          </div>
          <h1 className="font-display text-[clamp(2.25rem,5vw,3.5rem)] leading-[1.15] font-medium mb-2 text-foreground text-balance">
            {store.hero.title}
          </h1>
          <p className="text-[clamp(0.9375rem,1.4vw,1.0625rem)] text-muted-foreground leading-[1.6] max-w-[520px] mx-auto mb-6 text-balance">
            {store.hero.subtitle}
          </p>
          <div className="flex items-center justify-center flex-wrap gap-3">
            <Button
              variant="primary"
              size="lg"
              className="bg-accent text-accent-foreground border-none hover:not-disabled:bg-accent-hover"
              onClick={() => void navigate({ href: store.hero.primaryCta.to || '/shop' })}
            >
              {store.hero.primaryCta.label || 'Shop All Offerings'} <ArrowRight size={15} />
            </Button>
            {store.hero.secondaryCta.label && store.hero.secondaryCta.to && (
              <Button
                variant="secondary"
                size="lg"
                onClick={() => void navigate({ href: store.hero.secondaryCta.to })}
              >
                {store.hero.secondaryCta.label}
              </Button>
            )}
          </div>
        </div>
      </section>

      {/* 2. Trust Strip */}
      <section
        className="bg-background-subtle border-b border-border py-6"
        aria-label="Atelier Commitments"
      >
        <div className="container">
          <div className="grid grid-cols-4 max-tablet:grid-cols-2 max-xs:grid-cols-1 max-xs:text-center gap-4">
            <div className="flex items-center gap-3 max-xs:flex-col max-xs:justify-center">
              <Truck size={24} className="text-accent-text shrink-0" />
              <div>
                <h4 className="font-sans text-[0.84375rem] font-semibold text-foreground mb-0.5">
                  Free Delivery
                </h4>
                <p className="text-[0.75rem] text-muted-foreground">
                  No delivery charge on any order.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 max-xs:flex-col max-xs:justify-center">
              <ShieldCheck size={24} className="text-accent-text shrink-0" />
              <div>
                <h4 className="font-sans text-[0.84375rem] font-semibold text-foreground mb-0.5">
                  Handcrafted in Kathmandu
                </h4>
                <p className="text-[0.75rem] text-muted-foreground">
                  30+ year family tradition partnering with Nepalese artisans.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 max-xs:flex-col max-xs:justify-center">
              <Music size={24} className="text-accent-text shrink-0" />
              <div>
                <h4 className="font-sans text-[0.84375rem] font-semibold text-foreground mb-0.5">
                  Sound-Tested Resonance
                </h4>
                <p className="text-[0.75rem] text-muted-foreground">
                  Tuned CDEFGAB chakra sets and bowls checked for long sustain.
                </p>
              </div>
            </div>

            {store.metrics.rating > 0 && store.metrics.reviewCount > 0 && (
              <div className="flex items-center gap-3 max-xs:flex-col max-xs:justify-center">
                <Star size={24} className="text-accent-text shrink-0" />
                <div>
                  <h4 className="font-sans text-[0.84375rem] font-semibold text-foreground mb-0.5">
                    {store.metrics.rating} ★ Collector Rating
                  </h4>
                  <p className="text-[0.75rem] text-muted-foreground">
                    {store.metrics.reviewCount} verified{' '}
                    {store.metrics.reviewCount === 1 ? 'review' : 'reviews'}.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 3. Shop Sections / Department Categories Grid */}
      <section className="pt-12 pb-9" aria-labelledby="categories-heading">
        <div className="container">
          <div className="text-center mb-7">
            <span className="uppercase-tracking text-accent-text">
              Atelier Sections
            </span>
            <h2 id="categories-heading" className="mt-1">
              Explore By Tradition
            </h2>
          </div>

          {collectionsQuery.isLoading ? (
            <CollectionTilesSkeleton />
          ) : (
            <div className="grid grid-cols-3 max-lglayout:grid-cols-2 max-cards:grid-cols-1 gap-4 mt-6">
              {collections.map((col) => (
                <Link
                  key={col.id}
                  to="/shop"
                  search={{ category: col.slug }}
                  className="group bg-card border border-border rounded-sm overflow-hidden flex flex-col transition-all duration-150 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-md"
                  aria-label={`Explore ${col.name}`}
                >
                  <div className="w-full aspect-[4/3] overflow-hidden bg-background-subtle">
                    <img
                      src={col.image}
                      alt={col.name}
                      className="w-full h-full object-cover transition-transform duration-250 group-hover:scale-[1.04]"
                      loading="lazy"
                    />
                  </div>
                  <div className="p-3.5 text-center">
                    <h3 className="font-display text-[1.1875rem] font-semibold text-foreground mb-0.5">
                      {col.name}
                    </h3>
                    <span className="text-[0.75rem] text-muted-subtle">
                      {col.itemCount} Curated Offerings
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. Top Selling Bestsellers Section */}
      <section className="pt-9 pb-12">
        <div className="container">
          <div className="flex items-end justify-between flex-wrap gap-3.5 mb-6">
            <div>
              <span className="uppercase-tracking text-accent-text">Practitioner Favorites</span>
              <h2 className="mt-1">Featured Singing Bowls &amp; Sets</h2>
            </div>
            <Link
              to="/shop"
              search={{ sort: 'bestseller' }}
              className="flex items-center gap-1 text-[0.84375rem] text-accent-text font-semibold hover:underline"
            >
              View All Featured <ArrowRight size={14} />
            </Link>
          </div>

          {bestLoading ? (
            <LoadingState count={4} columns={4} />
          ) : (
            <ProductGrid products={bestsellers} columns={4} />
          )}
        </div>
      </section>

      {/* 5. Seasonal Atelier Offer Banner */}
      <section className="pt-6 pb-12">
        <div className="container">
          <div className="bg-gradient-to-br from-[#111111] to-[#241F1A] text-white rounded-lg p-[clamp(28px,5vw,48px)] flex flex-col items-center text-center shadow-lg">
            <span className="inline-flex items-center gap-1.5 text-[0.75rem] uppercase tracking-[0.1em] font-bold text-accent mb-2.5">
              <Sparkles size={16} /> {store.promotion.announcementTitle} ·{' '}
              {store.promotion.bannerHeadline}
            </span>
            <h2 className="text-[clamp(1.75rem,3.5vw,2.4rem)] text-white mb-3">
              Each Singing Bowl Carries Its Own Story
            </h2>
            <p className="max-w-[640px] text-[#E5DFD5] text-[0.95rem] leading-[1.6] mb-6">
              {store.promotion.announcementText} Enjoy 30% seasonal savings across our Kathmandu studio catalog with free, protectively packed delivery.
            </p>
            <div className="flex items-center justify-center flex-wrap gap-3">
              <Button
                variant="primary"
                size="lg"
                className="bg-accent text-accent-foreground border-none hover:not-disabled:bg-accent-hover"
                onClick={() => void navigate({ to: '/shop' })}
              >
                Browse Full Catalog <ArrowRight size={15} />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* 6. New Arrivals Section */}
      <section className="pt-9 pb-12">
        <div className="container">
          <div className="flex items-end justify-between flex-wrap gap-3.5 mb-6">
            <div>
              <span className="uppercase-tracking text-accent-text">Newly Forged in Kathmandu</span>
              <h2 className="mt-1">Recent Workshop Creations</h2>
            </div>
            <Link
              to="/shop"
              search={{ sort: 'newest' }}
              className="flex items-center gap-1 text-[0.84375rem] text-accent-text font-semibold hover:underline"
            >
              Explore All {newestRes?.total ?? ''} Offerings <ArrowRight size={14} />
            </Link>
          </div>

          {newestLoading ? (
            <LoadingState count={4} columns={4} />
          ) : (
            <ProductGrid products={featuredProducts} columns={4} />
          )}
        </div>
      </section>

      {/* 7. Verified Reviews & Kathmandu Artisans Highlight */}
      {(reviewsQuery.isLoading || reviews.length > 0) && (
        <section
          className="pt-9 pb-14 bg-background-subtle border-t border-border-subtle"
          aria-labelledby="reviews-heading"
        >
          <div className="container">
            <div className="text-center mb-7">
              <span className="uppercase-tracking text-accent-text">
                Verified Collector Feedback
              </span>
              <h2 id="reviews-heading" className="mt-1">
                Trusted by Sound Healers Worldwide
              </h2>
            </div>

            {reviewsQuery.isLoading ? (
              <ReviewCardsSkeleton />
            ) : (
              <div className="grid grid-cols-3 max-lglayout:grid-cols-2 max-cards:grid-cols-1 gap-5">
                {reviews.map((rev) => (
                  <article
                    key={rev.id}
                    className="bg-card border border-border rounded-md p-5 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-accent-text font-bold text-[0.875rem]">
                          {'★'.repeat(rev.rating)}
                        </span>
                        <span className="text-[0.75rem] text-muted-subtle">{rev.date}</span>
                      </div>
                      <p className="text-[0.875rem] text-foreground leading-[1.6]">
                        “{rev.comment}”
                      </p>
                    </div>
                    <div className="border-t border-border-subtle pt-2.5">
                      <div className="text-[0.8125rem] font-bold text-foreground">{rev.author}</div>
                      <div className="text-[0.75rem] text-muted-subtle whitespace-nowrap overflow-hidden text-ellipsis">
                        {rev.productTitle}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 8. Newsletter Signup */}
      <section
        className="bg-background-subtle border-t border-border py-[50px] text-center"
        aria-labelledby="newsletter-heading"
      >
        <div className="container max-w-[580px]">
          <span className="uppercase-tracking text-accent-text">Kathmandu Atelier Updates</span>
          <h2 id="newsletter-heading" className="mt-1 mb-2">
            Join the Krisal Handicraft Circle
          </h2>
          <p className="text-muted-foreground text-[0.875rem] leading-[1.6]">
            Receive notifications when new Full Moon singing bowls, tuned 7-chakra sets, and antique Nepalese gongs leave our workshop.
          </p>

          {newsSuccess ? (
            <div className="mt-4 py-3 px-4 bg-accent-subtle border border-accent-border rounded-sm text-accent-text text-[0.84375rem] font-semibold">
              Thank you for subscribing to Krisal Handicraft!
            </div>
          ) : (
            <form
              onSubmit={handleNewsletterSubmit}
              className="flex max-w-[440px] mx-auto mt-4 gap-1 max-[500px]:flex-col"
            >
              <Input
                type="email"
                placeholder="Enter your email address"
                value={newsEmail}
                onChange={(e) => {
                  setNewsEmail(e.target.value);
                  if (newsError) setNewsError('');
                }}
                error={Boolean(newsError)}
                className="flex-1 py-2.5 px-3.5"
                aria-label="Email address for newsletter"
              />
              <Button type="submit" variant="primary" size="md" loading={newsletter.isPending}>
                Subscribe
              </Button>
            </form>
          )}
          {newsError && <FieldError message={newsError} className="block mt-1.5" />}
        </div>
      </section>
    </div>
  );
}
