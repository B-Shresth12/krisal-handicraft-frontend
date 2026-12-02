import { Heart, Trash2 } from 'lucide-react';
import { useWishlist } from '@/hooks/useWishlist';
import { useProductsByIdsQuery } from '@/queries/useProductQueries';
import Breadcrumbs from '@/components/common/Breadcrumbs';
import ProductGrid from '@/components/product/ProductGrid';
import EmptyState from '@/components/common/EmptyState';
import LoadingState from '@/components/common/LoadingState';

export default function Wishlist() {
  const { wishlistIds, wishlistCount, clearWishlist } = useWishlist();
  const { data, isLoading } = useProductsByIdsQuery(wishlistIds);
  // Previous results stay visible while refetching; hide pieces that were just removed.
  const wishlistProducts = (data?.products ?? []).filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="container pt-8 pb-20">
      <Breadcrumbs items={[{ label: 'Saved Pieces' }]} />

      <div className="flex items-end justify-between flex-wrap gap-4 mb-8">
        <div>
          <span className="uppercase-tracking text-accent-text">Mindful Curation</span>
          <h1 className="font-display text-[clamp(1.85rem,3.5vw,2.5rem)] mt-1">
            Saved Pieces ({wishlistCount})
          </h1>
        </div>

        {wishlistCount > 0 && (
          <button
            type="button"
            onClick={clearWishlist}
            className="inline-flex items-center gap-1.5 text-[0.8125rem] text-muted-subtle hover:text-foreground transition-colors duration-150"
          >
            <Trash2 size={14} /> Clear all saved pieces
          </button>
        )}
      </div>

      {wishlistCount === 0 ? (
        <EmptyState
          icon={Heart}
          title="Your Wishlist is Empty"
          description="Explore our collection and click the heart icon on any piece to save it for future consideration."
          actionLabel="Browse Catalog"
          actionTo="/shop"
        />
      ) : isLoading ? (
        <LoadingState count={Math.min(wishlistCount, 4)} columns={4} />
      ) : (
        <ProductGrid products={wishlistProducts} columns={4} />
      )}
    </div>
  );
}
