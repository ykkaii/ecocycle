export type UserRole =
  | 'supplier'
  | 'manufacturer'
  | 'buyer'
  | 'recycler'
  | 'admin';

export interface Profile {
  id: string;
  name: string;
  role: UserRole;
  company: string | null;
  email?: string | null;
}

export interface RawMaterial {
  id: string;
  title: string;
  type: 'rice_straw' | 'beet_pulp' | 'manure';
  description: string;
  pricePerTon: number;
  volume: number;
  location: string;
  imageUrl?: string;
  sellerId: string;
  sellerName?: string;
  sellerEmail?: string | null;
  createdAt: string;
  rating?: number;
  reviewCount?: number;
}

export interface Product {
  id: string;
  title: string;
  category: 'tableware' | 'pots' | 'cassettes' | 'trays';
  description: string;
  price: number;
  unit: string;
  location?: string;
  imageUrl?: string;
  manufacturerId: string;
  manufacturerName?: string;
  manufacturerEmail?: string | null;
  biodegradableMonths: number;
  createdAt: string;
  rating?: number;
  reviewCount?: number;
}

export type RecyclingCategory = 'tableware' | 'pots' | 'cassettes' | 'trays';
export type RecyclingSourceKind = 'raw' | 'product';
export type RecyclingStatus =
  | 'pending'
  | 'accepted'
  | 'in_progress'
  | 'completed'
  | 'rejected';

export interface RecyclingPoint {
  id: string;
  name: string;
  address: string;
  region: string;
  phone?: string | null;
  email?: string | null;
  accepts: RecyclingCategory[];
  workingHours?: string | null;
  description?: string | null;
  latitude?: number | null;
  longitude?: number | null;
}

export interface RecyclingRequest {
  id: string;
  userId: string;
  userName?: string | null;
  userEmail?: string | null;
  pointId: string | null;
  pointName?: string | null;
  sourceKind: RecyclingSourceKind;
  category: RecyclingCategory | null;
  rawType: 'rice_straw' | 'beet_pulp' | 'manure' | null;
  volume: number;
  comment?: string | null;
  adminComment?: string | null;
  status: RecyclingStatus;
  createdAt: string;
}


export type DealItemKind = 'raw' | 'product';

export type DealStatus =
  | 'pending'
  | 'accepted'
  | 'rejected'
  | 'completed'
  | 'cancelled';

export interface Deal {
  id: string;
  itemKind: DealItemKind;
  itemId: string;
  itemTitle: string;
  buyerId: string;
  buyerName: string;
  buyerEmail?: string | null;
  sellerId: string;
  sellerName: string;
  volume: number;
  pricePerUnit: number;
  totalPrice: number;
  message?: string | null;
  status: DealStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Review {
  id: string;
  itemId: string;
  itemKind?: DealItemKind;
  authorId?: string;
  authorName: string;
  rating: number;
  /** текст отзыва (data/reviews) */
  comment?: string;
  /** текст отзыва (lib/deals) */
  text?: string;
  createdAt: string;
}

export type OrderStatus =
  | 'created'
  | 'paid'
  | 'seller_notified'
  | 'packing'
  | 'shipped'
  | 'in_transit'
  | 'delivered';

export interface Order {
  sellerId?: string;
  id: string;
  itemId: string;
  itemTitle: string;
  itemKind: 'raw' | 'product';
  sellerName: string;
  quantity: number;
  unitLabel: string;
  unitPrice: number;
  subtotal: number;
  commission: number;
  sellerPayout: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
  buyerName?: string;
  buyerId?: string;
  trackingNumber?: string;
}

export interface PremiumPlan {
  id: string;
  name: string;
  priceMonthly: number;
  priceYearly: number;
  description: string;
  features: string[];
  highlighted?: boolean;
  audience: string;
  commissionRate: number; // 0.05 = 5%
}

export interface UserSubscription {
  planId: string;
  planName: string;
  period: 'monthly' | 'yearly';
  commissionRate: number;
  startedAt: string;
  expiresAt: string;
  active: boolean;
}

export interface TrackingEvent {
  at: string;
  title: string;
  description: string;
  place?: string;
}
