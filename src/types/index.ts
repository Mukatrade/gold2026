// User and Authentication Types
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  companyName?: string;
  phone: string;
  isApproved: boolean;
  isAdmin: boolean;
  subscriptionTier: 'free' | 'pro' | 'enterprise';
  subscriptionExpiry?: Date;
  freeTrialDays: number;
  freeTrialStartDate?: Date;
  features: string[];
  createdAt: Date;
  neonDatabaseUrl?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignupData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  companyName?: string;
  phone: string;
}

// Introducer Types
export interface Introducer {
  id: string;
  userId: string;
  name: string;
  email?: string;
  phone?: string;
  createdAt: Date;
}

// Buyer/Seller Types
export type ClientType = 'buyer' | 'seller';

export interface Client {
  id: string;
  userId: string;
  type: ClientType;
  firstName: string;
  lastName: string;
  introducerId?: string;
  introducerName?: string;
  email?: string;
  phone: string;
  country: string;
  notes?: string;
  whatsappConnected?: boolean;
  profilePicture?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

// Refinery Types
export interface Refinery {
  id: string;
  userId: string;
  code: string;
  name: string;
  location?: string;
  isActive: boolean;
  createdAt: Date;
}

// Country Types
export interface Country {
  id: string;
  code: string;
  name: string;
  isActive: boolean;
}

// Shipment Terms
export type ShipmentTerm = 'Cash and Carry' | 'CIF' | 'FOB';

// Offer Types
export type OfferType = 'buy' | 'sell';
export type OfferStatus = 'active' | 'sent' | 'negotiating' | 'closed' | 'expired' | 'archived';

export interface Offer {
  id: string;
  userId: string;
  offerNumber: string;
  clientId: string;
  clientName?: string;
  clientType: ClientType;
  type: OfferType;
  refineries: string[];
  refineryNames?: string[];
  quantity: number;
  pricePerKg: number;
  country: string;
  shipmentTerms: ShipmentTerm;
  commission: number;
  commissionType: 'percent' | 'fixed';
  comments?: string;
  status: OfferStatus;
  createdAt: Date;
  updatedAt: Date;
  expiryDate?: Date;
}

// Match Types
export interface MatchCriteria {
  refinery?: string;
  shipmentTerms?: ShipmentTerm;
  country?: string;
  minQuantity?: number;
  maxQuantity?: number;
  minPrice?: number;
  maxPrice?: number;
}

export interface MatchResult {
  offer: Offer;
  matchScore: number;
  matchingCriteria: string[];
  priceDifference?: number;
  quantityDifference?: number;
}

// Sent Offer Types
export interface SentOffer {
  id: string;
  userId: string;
  offerId: string;
  clientId: string;
  clientType: ClientType;
  sentAt: Date;
  messageTemplate: string;
  customMessage?: string;
  whatsappNumber: string;
  status: 'sent' | 'read' | 'replied' | 'followed_up';
  followUpDate?: Date;
  notes?: string;
}

// Message Template Types
export interface MessageTemplate {
  id: string;
  userId: string;
  name: string;
  template: string;
  isDefault: boolean;
  createdAt: Date;
}

// AI Extracted Offer
export interface AIExtractedOffer {
  clientName?: string;
  clientType?: ClientType;
  refineries?: string[];
  quantity?: number;
  pricePerKg?: number;
  country?: string;
  shipmentTerms?: ShipmentTerm;
  commission?: number;
  commissionType?: 'percent' | 'fixed';
  comments?: string;
  confidence: number;
  missingFields: string[];
}

// Subscription Types
export interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  billingPeriod: 'monthly' | 'yearly';
  maxOffers: number;
  maxClients: number;
  features: string[];
  includesAI: boolean;
}

// Admin Types
export interface PendingUser {
  user: User;
  requestedAt: Date;
}

export interface FeatureFlag {
  id: string;
  name: string;
  description: string;
  isEnabled: boolean;
}

// Dashboard Stats
export interface DashboardStats {
  totalBuyers: number;
  totalSellers: number;
  totalOffers: number;
  activeOffers: number;
  matchesFound: number;
  offersSent: number;
  pendingFollowUps: number;
}

// Notification Types
export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  isRead: boolean;
  createdAt: Date;
}
