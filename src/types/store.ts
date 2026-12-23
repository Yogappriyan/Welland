export type StaffRole = 'owner' | 'catalogue_editor' | 'fulfillment_staff';

export type OrderStatus =
  | 'pending_review'
  | 'confirmed'
  | 'in_production'
  | 'ready'
  | 'dispatched'
  | 'delivered'
  | 'installed'
  | 'cancelled';

export type PaymentStatus =
  | 'cod_pending'
  | 'awaiting_acceptance'
  | 'paid_verified'
  | 'refunded'
  | 'cancelled';

export type QuoteStatus = 'requested' | 'quoted' | 'accepted' | 'declined' | 'closed';

export type MeasurementStatus = 'requested' | 'confirmed' | 'completed' | 'cancelled';

export interface ProductDimensions {
  widthCm: number;
  depthCm: number;
  heightCm: number;
  seatHeightCm?: number;
  mattressSize?: string;
  outerFootprint?: string;
  clearanceNote?: string;
}

export interface ProductVariant {
  sku: string;
  label: string;
  finish: string;
  colorHex: string;
  sizeLabel?: string;
  pricePaise: number;
  compareAtPaise?: number;
  stock: number;
  leadTimeDays: number;
  imageUrl?: string;
}

export interface Product {
  id: string;
  slug: string;
  sku: string;
  name: string;
  subtitle: string;
  description: string;
  categorySlug: string;
  subcategory: string;
  roomTags: string[];
  styleTags: string[];
  pricePaise: number;
  compareAtPaise?: number;
  primaryMaterial: string;
  primaryFinish: string;
  colorName: string;
  colorHex: string;
  dimensions: ProductDimensions;
  storageType?: 'none' | 'hydraulic' | 'drawer' | 'shelved' | 'hinged' | 'sliding';
  seatingCount?: number;
  has3D?: boolean;
  threeDModelType?: 'door' | 'sofa' | 'bed' | 'wardrobe' | 'dining';
  images: string[];
  variants: ProductVariant[];
  careInstructions: string;
  warranty: string;
  returnPolicy: string;
  assemblyIncluded: boolean;
  leadTimeDays: number;
  stock: number;
  isBestSeller?: boolean;
  isNewArrival?: boolean;
  featuredRank?: number;
  published: boolean;
  archived?: boolean;
  isSample?: boolean;
  searchTerms?: string[];
  updatedAt?: string;
}

export interface Category {
  id: string;
  slug: string;
  code: string;
  name: string;
  shortLabel: string;
  description: string;
  order: number;
  imageUrl: string;
  accentTone: string;
  subcategories: string[];
  isCustomOnly?: boolean;
  published: boolean;
}

export interface HeroSlide {
  id: string;
  order: number;
  eyebrow: string;
  headline: string;
  caption: string;
  ctaLabel: string;
  ctaHref: string;
  imageUrl: string;
  productSlug: string;
  sceneType: 'door' | 'living' | 'bed' | 'wardrobe' | 'dining';
  published: boolean;
}

export interface RoomHotspot {
  number: number;
  productSlug: string;
  xPercent: number;
  yPercent: number;
  label: string;
}

export interface RoomScene {
  id: string;
  slug: string;
  name: string;
  headline: string;
  description: string;
  imageUrl: string;
  accentColor: string;
  hotspots: RoomHotspot[];
}

export interface CartItem {
  itemKey: string;
  productId: string;
  slug: string;
  name: string;
  sku: string;
  variantLabel: string;
  finish: string;
  colorHex: string;
  imageUrl: string;
  unitPricePaise: number;
  quantity: number;
  dimensionsLabel: string;
  configuration?: Record<string, string | number | boolean>;
  isSample?: boolean;
  addedAt: number;
}

export interface SavedAddress {
  id: string;
  label: string;
  recipientName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pinCode: string;
  isDefault?: boolean;
}

export interface OrderRequestLine {
  productId: string;
  sku: string;
  name: string;
  variantLabel: string;
  finish: string;
  quantity: number;
  requestedUnitPricePaise: number;
  acceptedUnitPricePaise?: number;
  imageUrl?: string;
  configuration?: Record<string, string | number | boolean>;
}

export interface OrderRequest {
  requestId: string;
  ownerUid: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  pinCode: string;
  addressSnapshot: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    pinCode: string;
  };
  items: OrderRequestLine[];
  includeAssembly: boolean;
  customerNotes?: string;
  estimatedSubtotalPaise: number;
  acceptedTotalPaise?: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  isDemo: boolean;
  staffNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CustomQuote {
  quoteId: string;
  ownerUid: string;
  itemType: string;
  dimensionsSummary: string;
  widthMm?: number;
  heightMm?: number;
  thicknessMm?: number;
  material: string;
  finish: string;
  hingeSide?: string;
  swingDirection?: string;
  budgetRange: string;
  pinCode: string;
  contact: string;
  notes: string;
  status: QuoteStatus;
  quotedPricePaise?: number;
  expiresAt?: string;
  staffReply?: string;
  createdAt: string;
}

export interface MeasurementRequest {
  measurementId: string;
  ownerUid: string;
  pinCode: string;
  addressSummary: string;
  preferredDate: string;
  preferredSlot: string;
  scope: string;
  contact: string;
  status: MeasurementStatus;
  staffNote?: string;
  createdAt: string;
}

export interface RestockRequest {
  id: string;
  ownerUid: string;
  productId: string;
  productName: string;
  sku: string;
  variantLabel: string;
  email: string;
  status: 'open' | 'notified' | 'closed';
  createdAt: string;
}

export interface ProductReview {
  reviewId: string;
  productId: string;
  ownerUid: string;
  orderId: string;
  authorName: string;
  rating: number;
  comment: string;
  published: boolean;
  verifiedPurchase: boolean;
  createdAt: string;
}

export interface PublicStoreSettings {
  brandName: string;
  legalNote: string;
  currency: 'INR';
  deliveryFeePaise: number;
  freeDeliveryThresholdPaise: number;
  assemblyFeePaise: number;
  gstPercent: number;
  taxIncludedInPrices: boolean;
  serviceablePinPrefixes: string[];
  serviceableCities: string[];
  supportEmail: string;
  supportPhone: string;
  showroomAddress: string;
  showroomHours: string;
  deliveryPolicy: string;
  assemblyPolicy: string;
  returnPolicy: string;
  carePolicy: string;
}

export interface CustomProjectExample {
  id: string;
  title: string;
  location: string;
  itemType: string;
  dimensions: string;
  material: string;
  summary: string;
  imageUrl: string;
  indicativeBudget: string;
}
