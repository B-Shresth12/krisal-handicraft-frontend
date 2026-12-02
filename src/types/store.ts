export type CurrencyCode = 'USD' | 'NPR';

export type StockStatus = 'in_stock' | 'low_stock' | 'out_of_stock';

export interface ProductColor {
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: string;
  categorySlug: string;
  price: number;
  originalPrice?: number;
  priceNpr: number;
  originalPriceNpr?: number;
  rating: number;
  reviewCount: number;
  image: string;
  images?: string[];
  shortDescription: string;
  description: string;
  specifications?: Record<string, string>;
  colors?: ProductColor[];
  sizes?: string[];
  stockStatus: StockStatus;
  stockCount?: number;
  isBestseller?: boolean;
  isNewArrival?: boolean;
  collectionSlugs?: string[];
}

export interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  description?: string;
}

export interface CollectionItem {
  id: string;
  slug: string;
  name: string;
  description: string;
  image: string;
  itemCount: number;
}

export type ProductSortOption =
  | 'featured'
  | 'newest'
  | 'bestseller'
  | 'price_asc'
  | 'price_desc'
  | 'rating';

export interface ProductFiltersState {
  category?: string;
  collection?: string;
  search?: string;
  minPrice?: string | number;
  maxPrice?: string | number;
  minRating?: string | number;
  inStockOnly?: boolean;
  sort?: ProductSortOption | string;
}

// Shipping methods are configured per zone in the admin, so ids are open-ended.
export type ShippingMethodId = string;

export type PaymentMethodId = 'cod' | 'fonepay' | 'card';

export interface ShippingMethod {
  id: ShippingMethodId;
  name: string;
  deliveryTime: string;
  price: number;
  freeThreshold?: number;
  priceNpr?: number;
  freeThresholdNpr?: number;
}

export interface PaymentMethod {
  id: PaymentMethodId;
  name: string;
  description: string;
}

export interface OrderTotals {
  subtotal: number;
  shipping: number;
  estimatedTax: number;
  discount: number;
  total: number;
  /** Null when no shipping method is configured for the destination. */
  shippingMethod: ShippingMethod | null;
}

export type OrderTotalsNpr = Omit<OrderTotals, 'shippingMethod'>;

export interface CartLine {
  lineId: string;
  productId: string;
  color: string;
  size: string;
  quantity: number;
  addedAt: number;
}

export interface EnrichedCartItem extends CartLine {
  product: Product;
  price: number;
  priceNpr: number;
  lineTotal: number;
  lineTotalNpr: number;
}

export type CartIssueCode =
  | 'unavailable'
  | 'out_of_stock'
  | 'insufficient_stock'
  | 'invalid_color'
  | 'invalid_size'
  | 'invalid_option';

export interface CartIssue {
  lineId: string;
  productId: string;
  code: CartIssueCode;
  message: string;
  available: number | null;
}

export interface AppliedCoupon {
  code: string;
  type: string;
  value: number;
  label: string;
}

export interface CartQuoteRequest {
  items: CartLine[];
  couponCode?: string;
  deliveryMethod?: ShippingMethodId;
  country?: string;
}

export interface CartQuote {
  items: EnrichedCartItem[];
  totals: OrderTotals;
  totalsNpr: OrderTotalsNpr;
  coupon: AppliedCoupon | null;
  couponError: string | null;
  issues: CartIssue[];
}

export interface ShippingAddress {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  province: string;
  postalCode: string;
  country: string;
  orderNotes?: string;
}

export interface BillingAddress {
  fullName: string;
  address: string;
  city: string;
  province: string;
  postalCode: string;
  country: string;
}

export interface OrderRequest {
  items: Array<Pick<CartLine, 'productId' | 'color' | 'size' | 'quantity'>>;
  couponCode?: string;
  deliveryMethod: ShippingMethodId;
  paymentMethod: PaymentMethodId;
  currency: CurrencyCode;
  shippingAddress: ShippingAddress;
  useShippingForBilling: boolean;
  billingAddress: BillingAddress | null;
}

export interface Order {
  orderReference: string;
  createdAt: string;
  items: EnrichedCartItem[];
  totals: OrderTotals;
  totalsNpr: OrderTotalsNpr;
  currency: CurrencyCode;
  exchangeRate: number;
  shippingAddress: ShippingAddress;
  billingAddress: BillingAddress;
  deliveryMethod: ShippingMethodId;
  paymentMethod: PaymentMethodId;
  paymentStatus: string;
  status: string;
  statusCode: string;
  isSimulated: boolean;
  message: string;
}

export interface TeamMember {
  name: string;
  role: string;
  bio: string;
}

export interface ProductionPartner {
  name: string;
  location: string;
  description: string;
}

export interface CustomerReview {
  id: string;
  author: string;
  date: string;
  rating: number;
  comment: string;
  productTitle: string;
}

export interface StoreContent {
  brandName: string;
  tagline: string;
  location: string;
  currency: CurrencyCode;
  metrics: {
    rating: number;
    reviewCount: number;
    salesCount: number;
    admirersCount: number;
    tenureLabel: string;
    totalListingsCount: number;
  };
  promotion: {
    bannerHeadline: string;
    announcementDate: string;
    announcementTitle: string;
    announcementText: string;
    shippingHighlight: string;
  };
  brandAssets: { logoPath: string; heroImage: string; workshopImage: string };
  hero: {
    kicker: string;
    title: string;
    subtitle: string;
    primaryCta: { label: string; to: string };
    secondaryCta: { label: string; to: string };
  };
  about: {
    headline: string;
    locationLabel: string;
    storyParagraphs: string[];
    teamMembers: TeamMember[];
    productionPartners: ProductionPartner[];
  };
  contact: {
    location: string;
    email: string;
    socialLinks: { instagram: string; facebook: string };
  };
}

export interface ServerCurrency {
  base: CurrencyCode;
  usdToNprRate: number;
  detectedCountry: string | null;
  suggested: CurrencyCode;
}

export interface StoreBootstrap {
  store: StoreContent;
  currency: ServerCurrency;
  shippingMethods: ShippingMethod[];
  paymentMethods: PaymentMethod[];
}
