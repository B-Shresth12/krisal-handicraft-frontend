export type CurrencyCode = 'USD' | 'NPR';

export type StockStatus = 'in_stock' | 'low_stock' | 'out_of_stock';

export interface ProductColor {
  name: string;
  hex: string;
}

/** A size is the sellable variant: its own price (visitor's currency) and stock. */
export interface ProductSize {
  label: string;
  price: number;
  stockStatus: StockStatus;
  stockCount: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: string;
  categorySlug: string;
  /** In `currency`: the API sends only the visitor's currency (decided by IP). With sizes, the lowest size price. */
  price: number;
  currency: CurrencyCode;
  rating: number;
  reviewCount: number;
  image: string;
  images?: string[];
  shortDescription: string;
  description: string;
  specifications?: Record<string, string>;
  colors?: ProductColor[];
  sizes?: ProductSize[];
  /** With sizes, the total over all sizes; a cart line uses its size's stock. */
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
  /** Cap on returned products; `total` still counts every match. */
  limit?: number;
}

export type PaymentMethodId = 'cod' | 'fonepay' | 'card' | 'bank_transfer';

export interface PaymentMethod {
  id: PaymentMethodId;
  name: string;
  description: string;
  /** Delivery countries it covers: Nepal only, or everywhere else. The API enforces it. */
  region: 'nepal' | 'international';
}

export interface OrderTotals {
  subtotal: number;
  shipping: number;
  estimatedTax: number;
  discount: number;
  total: number;
}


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
  lineTotal: number;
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
}

export interface CartQuote {
  items: EnrichedCartItem[];
  totals: OrderTotals;
  currency: CurrencyCode;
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
  paymentMethod: PaymentMethodId;
  shippingAddress: ShippingAddress;
  useShippingForBilling: boolean;
  billingAddress: BillingAddress | null;
}

export interface Order {
  orderReference: string;
  createdAt: string;
  items: EnrichedCartItem[];
  totals: OrderTotals;
  /** The currency the order was placed in; every amount above is in it. */
  currency: CurrencyCode;
  shippingAddress: ShippingAddress;
  billingAddress: BillingAddress;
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
    phones: string[];
    socialLinks: { instagram: string; facebook: string };
  };
}

/** The storefront pages staff edit in the admin; each slug is also the route. */
export type ContentPageSlug = 'about' | 'shipping' | 'returns' | 'privacy' | 'terms';

export interface ContentPage {
  slug: ContentPageSlug;
  title: string;
  /** Sanitized HTML; '' until staff write the page. */
  content: string;
}

export interface ServerCurrency {
  base: CurrencyCode;
  detectedCountry: string | null;
  suggested: CurrencyCode;
}

export interface StoreBootstrap {
  store: StoreContent;
  currency: ServerCurrency;
  paymentMethods: PaymentMethod[];
  /** ISO-2 code → name of every country the checkout accepts. */
  countries: Record<string, string>;
}
