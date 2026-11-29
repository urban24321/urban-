export type CollectionKey = 'men' | 'women' | 'group-trips' | 'accessories';

export type SilhouetteType =
  | 'hoodie'
  | 'zip-hoodie'
  | 'sweatshirt'
  | 'tshirt'
  | 'oversized-tshirt'
  | 'crop-top'
  | 'matching-set'
  | 'casual-wear'
  | 'cap'
  | 'tote'
  | 'backpack';

export type GraphicStyle = 'script' | 'monogram' | 'campus' | 'class2027' | 'minimal';

export type RequestStatus =
  | 'New Request'
  | 'Under Review'
  | 'Quotation Sent'
  | 'Confirmed'
  | 'Completed';

export type CurrencyCode = 'USD' | 'EUR' | 'GBP';
export type LanguageCode =
  | 'EN'
  | 'FR'
  | 'DE'
  | 'ES'
  | 'IT'
  | 'PT'
  | 'NL'
  | 'SV'
  | 'DA'
  | 'NO'
  | 'FI'
  | 'PL'
  | 'RU'
  | 'TR';

export interface ProductColor {
  name: string;
  hex: string;
}

export interface Category {
  id: number;
  slug: string;
  title: string;
  collectionKey: CollectionKey;
  description: string;
  imageUrl: string;
  sortOrder: number;
}

export interface Product {
  id: number;
  slug: string;
  name: string;
  collection: CollectionKey;
  subcategorySlug: string;
  description: string;
  priceUsd: number;
  rating: number;
  reviewCount: number;
  silhouette: SilhouetteType;
  graphicStyle: GraphicStyle;
  colors: ProductColor[];
  sizes: string[];
  material: string;
  minQuantity: number;
  customizable: boolean;
  isBestseller: boolean;
  bestsellerOrder: number;
  studioImage?: string | null;
  lifestyleImage: string | null;
}

export interface RequestItem {
  id: string;
  productId: number | null;
  productSlug: string;
  productName: string;
  silhouette: SilhouetteType;
  graphicStyle: GraphicStyle;
  colorName: string;
  colorHex: string;
  size: string;
  quantity: number;
  notes: string;
  isCustom?: boolean;
  customText?: string;
  customMethod?: 'Print' | 'Embroidery';
  customArtworkUrl?: string;
  studioImage?: string | null;
  unitPriceUsd: number;
}

export interface CustomerRequest {
  id: number;
  trackingCode: string;
  status: RequestStatus;
  fullName: string;
  email: string;
  phone: string;
  organization: string;
  items: RequestItem[];
  customizationNotes: string;
  message: string;
  attachmentUrls: string[];
  adminNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface TrackedRequestSummary {
  trackingCode: string;
  status: RequestStatus;
  organization: string;
  itemCount: number;
  itemsSummary: Array<{ productName: string; colorName: string; size: string; quantity: number }>;
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessage {
  id: number;
  threadId: string;
  senderRole: 'customer' | 'admin';
  messageText: string;
  createdAt: string;
}

export interface ChatThread {
  threadId: string;
  visitorName: string;
  visitorEmail: string;
  status: 'open' | 'resolved';
  createdAt: string;
  updatedAt: string;
  lastMessage?: string;
  messageCount?: number;
}

export interface EmailInquiry {
  id: number;
  name: string;
  email: string;
  organization: string;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
}
