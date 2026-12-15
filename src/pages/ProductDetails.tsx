import * as React from 'react';
import { useEffect, useState } from 'react';
import { getRouteApi, Link, useNavigate } from '@tanstack/react-router';
import { ShoppingBag, Zap, Truck, ShieldCheck, Minus, Plus } from 'lucide-react';
import { useProductQuery, useRelatedProductsQuery } from '@/queries/useProductQueries';
import { ProductDetailsSkeleton } from '@/components/common/LoadingState';
import { useCart } from '@/hooks/useCart';
import WishlistButton from '@/components/common/WishlistButton';
import { generateCartLineId } from '@/stores/cartStore';
import { defaultSize, findSize } from '@/utils/variants';
import { useToast } from '@/hooks/useToast';
import Breadcrumbs from '@/components/common/Breadcrumbs';
import ProductGallery from '@/components/product/ProductGallery';
import VariantSelector from '@/components/product/VariantSelector';
import Price from '@/components/common/Price';
import Rating from '@/components/common/Rating';
import Button from '@/components/common/Button';
import ProductGrid from '@/components/product/ProductGrid';
import EmptyState from '@/components/common/EmptyState';
import { Badge } from '@/components/ui/badge';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import type { ProductColor } from '@/types/store';

const productRouteApi = getRouteApi('/products/$id');

export default function ProductDetails() {
  const { id } = productRouteApi.useParams();
  const navigate = useNavigate();
  const { addItem, openCart, cartLines } = useCart();
  const { showToast } = useToast();

  const { data, isLoading: loading } = useProductQuery(id);
  const product = data?.product ?? null;

  const { data: relatedData } = useRelatedProductsQuery(product?.id, 4);
  const relatedProducts = relatedData?.products ?? [];

  const [selectedColor, setSelectedColor] = useState<ProductColor | null>(null);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (product) {
      setSelectedColor(product.colors?.[0] || null);
      setSelectedSize(defaultSize(product)?.label ?? null);
      setQuantity(1);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [product, id]);

  if (loading) return <ProductDetailsSkeleton />;

  if (!product) {
    return (
      <div className="container py-20 px-6">
        <EmptyState
          title="Product Unavailable"
          description="The item you are attempting to inspect does not exist in our active catalog."
          actionLabel="Browse All Products"
          actionTo="/shop"
        />
      </div>
    );
  }

  // A product with sizes is priced and stocked per size.
  const variant = findSize(product, selectedSize ?? '') ?? product;
  const lineId = generateCartLineId(product.id, selectedColor?.name || '', selectedSize || '');
  const inBag = cartLines.find((line) => line.lineId === lineId)?.quantity ?? 0;
  // Stock left to add for this variant; undefined when the API doesn't send a count.
  const addable = variant.stockCount === undefined ? undefined : Math.max(0, variant.stockCount - inBag);
  const isOutOfStock = variant.stockStatus === 'out_of_stock';
  // Nothing more can be added: sold out, or every unit is already in the bag.
  const cannotAdd = isOutOfStock || addable === 0;
  const atMax = addable !== undefined && quantity >= addable;
  const stockVariant = isOutOfStock
    ? 'stockOut'
    : variant.stockStatus === 'low_stock'
      ? 'stockLow'
      : 'stockIn';

  const handleAddToCart = () => {
    if (cannotAdd) return;
    addItem(
      product.id,
      {
        color: selectedColor?.name || '',
        size: selectedSize || '',
      },
      quantity,
      variant.stockCount
    );
    showToast(`Added ${quantity} × ${product.name} to cart.`);
    openCart();
  };

  const handleBuyNow = () => {
    if (isOutOfStock) return;
    // When every unit is already in the bag, go straight to checkout.
    if (!cannotAdd) addItem(
      product.id,
      {
        color: selectedColor?.name || '',
        size: selectedSize || '',
      },
      quantity,
      variant.stockCount
    );
    void navigate({ to: '/checkout' });
  };

  return (
    <div className="container pt-7">
      <Breadcrumbs
        items={[
          { label: 'Shop', href: '/shop' },
          { label: product.category, href: `/shop?category=${product.categorySlug}` },
          { label: product.name },
        ]}
      />

      <div className="grid grid-cols-2 max-lglayout:grid-cols-1 gap-11 max-lglayout:gap-8 pt-6 pb-[60px]">
        {/* Left Column: Image Gallery */}
        <div>
          <ProductGallery
            key={product.id}
            images={product.images || [product.image]}
            productName={product.name}
          />
        </div>

        {/* Right Column: Purchase Module */}
        <div className="flex flex-col">
          <div className="text-[0.75rem] tracking-[0.08em] uppercase text-accent-text font-bold mb-1">
            {product.category}
          </div>
          <h1 className="font-display text-[clamp(1.75rem,3vw,2.35rem)] font-semibold leading-[1.2] mb-1 text-foreground">
            {product.name}
          </h1>

          <div className="flex items-center gap-2.5 mb-4 text-[0.8125rem] text-muted-foreground">
            {product.reviewCount > 0 && (
              <>
                <Rating score={product.rating} reviewCount={product.reviewCount} size={15} />
                <span className="text-muted-subtle">·</span>
              </>
            )}
            <Badge variant={stockVariant}>
              {isOutOfStock
                ? 'Out of Stock'
                : variant.stockStatus === 'low_stock'
                  ? `Only ${variant.stockCount || 3} Left in Stock`
                  : 'In Stock · Ready for Dispatch'}
            </Badge>
          </div>

          <div className="flex items-baseline gap-3 py-2 border-y border-border-subtle mb-4">
            <Price
              price={variant.price}
              size="lg"
            />
          </div>

          <p className="text-[0.9375rem] text-foreground leading-[1.65] mb-6">
            {product.description}
          </p>

          {/* Color & Size Variant Selection */}
          <VariantSelector
            colors={product.colors}
            sizes={product.sizes}
            selectedColor={selectedColor}
            selectedSize={selectedSize}
            onColorChange={setSelectedColor}
            onSizeChange={(size) => {
              setSelectedSize(size);
              setQuantity(1);
            }}
          />

          {/* Quantity Controls */}
          <div className="mb-6">
            <span className="text-[0.75rem] tracking-[0.08em] uppercase text-muted-foreground block mb-2">
              Quantity
            </span>
            <div className="inline-flex items-center bg-white border border-border rounded-sm h-10">
              <button
                type="button"
                className="w-[38px] h-full flex items-center justify-center text-muted-foreground hover:not-disabled:text-foreground disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                disabled={quantity <= 1 || cannotAdd}
                aria-label="Decrease quantity"
              >
                <Minus size={14} />
              </button>
              <span className="w-[38px] text-center font-semibold text-[0.875rem] tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                className="w-[38px] h-full flex items-center justify-center text-muted-foreground hover:not-disabled:text-foreground disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                onClick={() => setQuantity((prev) => prev + 1)}
                disabled={cannotAdd || atMax}
                aria-label="Increase quantity"
              >
                <Plus size={14} />
              </button>
            </div>
            {addable !== undefined && !isOutOfStock && (atMax || addable === 0) && (
              <p className="text-[0.75rem] text-muted-foreground mt-1.5" aria-live="polite">
                {addable === 0
                  ? `All ${variant.stockCount} in stock are already in your bag.`
                  : `Only ${variant.stockCount} in stock${inBag ? ` (${inBag} already in your bag)` : ''}.`}
              </p>
            )}
          </div>

          {/* Actions: Add to Cart & Buy Now */}
          <div className="flex gap-4 mt-4 mb-6 max-actions:flex-col">
            <Button
              variant="primary"
              size="lg"
              fullWidth
              onClick={handleAddToCart}
              disabled={cannotAdd}
            >
              <ShoppingBag size={16} />
              {isOutOfStock ? 'Sold Out' : 'Add to Cart'}
            </Button>

            <Button
              variant="secondary"
              size="lg"
              fullWidth
              onClick={handleBuyNow}
              disabled={isOutOfStock}
            >
              <Zap size={15} className="text-accent-text" /> Buy Now
            </Button>

            <WishlistButton
              product={product}
              size={18}
              className="shrink-0 w-12 h-auto self-stretch max-actions:w-full max-actions:h-11"
            />
          </div>

          {/* Value Props Strip */}
          <div className="grid grid-cols-2 gap-3 p-3.5 bg-background-subtle border border-border rounded-sm mb-6">
            <div className="flex items-center gap-2.5">
              <Truck size={18} className="text-accent-text shrink-0" />
              <div className="text-[0.75rem] text-muted-foreground">
                Free delivery on every order
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <ShieldCheck size={18} className="text-accent-text shrink-0" />
              <div className="text-[0.75rem] text-muted-foreground">
                Handcrafted in Kathmandu &amp; sound-tested before dispatch
              </div>
            </div>
          </div>

          {/* Expandable Specifications & Shipping Details */}
          <Accordion defaultValue={['specs']}>
            <AccordionItem value="specs">
              <AccordionTrigger>
                Craftsmanship &amp; Instrument Specifications
              </AccordionTrigger>
              <AccordionContent>
                {product.specifications ? (
                  <dl className="grid grid-cols-[150px_1fr] gap-x-3.5 gap-y-2">
                    {Object.entries(product.specifications).map(([key, val]) => (
                      <React.Fragment key={key}>
                        <dt className="text-muted-foreground text-[0.8125rem] font-semibold">
                          {key}
                        </dt>
                        <dd className="text-foreground text-[0.8125rem]">{val}</dd>
                      </React.Fragment>
                    ))}
                  </dl>
                ) : (
                  <p>Handcrafted Nepalese artisan specifications apply.</p>
                )}
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="shipping">
              <AccordionTrigger>
                Protective Packing &amp; Delivery
              </AccordionTrigger>
              <AccordionContent>
                <p className="mb-2">
                  Each singing bowl, chakra set, or gong is wrapped in multi-layer protective cushioning and sent directly from our Kathmandu workshop.
                </p>
                <p>Delivery is free on every order.</p>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </div>

      {/* Related Products Section */}
      {relatedProducts.length > 0 && (
        <section className="mt-16 mb-20 border-t border-border pt-16">
          <div className="flex items-end justify-between mb-8">
            <div>
              <span className="uppercase-tracking text-accent">Recommended For You</span>
              <h2 className="mt-1.5">Customers Also Viewed</h2>
            </div>
            <Link
              to="/shop"
              className="text-[0.8125rem] text-accent uppercase tracking-[0.08em] font-semibold hover:underline"
            >
              View All Products
            </Link>
          </div>

          <ProductGrid products={relatedProducts} columns={4} />
        </section>
      )}
    </div>
  );
}
