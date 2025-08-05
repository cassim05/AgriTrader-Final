export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  location?: string;
  role: 'user' | 'admin' | 'superadmin' | 'moderator';
  isVerified?: boolean;
  verificationBadge?: 'breeder' | 'shelter' | 'rescue';
  subscriptionPlan?: 'basic' | 'premium' | 'pro';
  subscriptionStatus?: 'active' | 'cancelled' | 'expired';
  subscriptionUntil?: string;
  twoFactorEnabled?: boolean;
  lastLogin?: string;
  permissions?: string[];
  isSuspended?: boolean;
  suspendedUntil?: string;
  createdAt: string;
}

export interface Listing {
  id: string;
  title: string;
  description: string;
  animalType: string;
  breed: string;
  price: number;
  images: string[];
  location: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
  sellerId: string;
  sellerName: string;
  status: 'active' | 'sold' | 'pending' | 'archived';
  isPremium?: boolean;
  premiumUntil?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  listingId: string;
  content: string;
  timestamp: string;
  read: boolean;
  type?: 'user' | 'system' | 'offer';
  metadata?: {
    offerId?: string;
    offerAmount?: number;
    offerStatus?: 'pending' | 'accepted' | 'rejected' | 'countered';
    actionRequired?: boolean;
    transactionId?: string;
    escrowId?: string;
  };
}

export interface Conversation {
  id: string;
  participants: string[];
  listingId: string;
  listingTitle: string;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
}

export interface Payment {
  id: string;
  userId: string;
  type: 'premium' | 'subscription' | 'verification' | 'donation' | 'listing_purchase';
  amount: number;
  currency: string;
  status: 'pending' | 'paid' | 'failed' | 'refunded';
  provider: 'stripe' | 'paystack' | 'yoco';
  providerTransactionId?: string;
  description: string;
  metadata?: {
    listingId?: string;
    subscriptionPlan?: string;
    duration?: number;
    verificationType?: 'breeder' | 'shelter' | 'rescue';
    sellerId?: string;
    buyerId?: string;
    isOffer?: boolean;
    offerId?: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface Subscription {
  id: string;
  userId: string;
  plan: 'basic' | 'premium' | 'pro';
  status: 'active' | 'cancelled' | 'expired';
  startDate: string;
  endDate: string;
  autoRenew: boolean;
  paymentId: string;
}

export interface PremiumListing {
  listingId: string;
  userId: string;
  startDate: string;
  endDate: string;
  paymentId: string;
  isActive: boolean;
}

export interface VerificationBadge {
  userId: string;
  type: 'breeder' | 'shelter' | 'rescue';
  status: 'pending' | 'verified' | 'rejected';
  verifiedAt?: string;
  expiresAt?: string;
  paymentId: string;
}

export interface PaymentProvider {
  name: string;
  key: string;
  isActive: boolean;
  supportedRegions: string[];
}

export interface PaymentIntent {
  id: string;
  amount: number;
  currency: string;
  type: Payment['type'];
  description: string;
  metadata?: Payment['metadata'];
  clientSecret?: string;
}

export interface Review {
  id: string;
  reviewerId: string;
  reviewerName: string;
  reviewerAvatar?: string;
  targetId: string; // User ID being reviewed
  targetType: 'seller' | 'buyer';
  listingId?: string;
  rating: number; // 1-5 stars
  comment: string;
  createdAt: string;
  updatedAt: string;
}

export interface Report {
  id: string;
  reporterId: string;
  targetType: 'listing' | 'user' | 'message';
  targetId: string;
  reason: 'spam' | 'inappropriate' | 'fraud' | 'fake' | 'other';
  description: string;
  status: 'pending' | 'reviewed' | 'resolved' | 'dismissed';
  createdAt: string;
  updatedAt: string;
}

export interface SavedSearch {
  id: string;
  userId: string;
  name: string;
  filters: {
    animalType?: string;
    breed?: string;
    minPrice?: number;
    maxPrice?: number;
    location?: string;
    radius?: number;
  };
  notificationsEnabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: 'message' | 'listing_match' | 'price_drop' | 'payment' | 'review' | 'system';
  title: string;
  message: string;
  data?: any;
  read: boolean;
  createdAt: string;
}

export interface AnimalHealthRecord {
  id: string;
  listingId: string;
  vaccinations: {
    name: string;
    date: string;
    nextDue?: string;
  }[];
  medicalHistory: {
    condition: string;
    treatment: string;
    date: string;
  }[];
  veterinarianInfo?: {
    name: string;
    clinic: string;
    phone: string;
  };
  healthCertificate?: string; // URL to certificate
  lastCheckup: string;
}

export interface WatchlistItem {
  id: string;
  userId: string;
  listingId: string;
  priceAlerts: boolean;
  statusAlerts: boolean;
  createdAt: string;
}

// Enhanced Payment System Types
export interface Transaction {
  id: string;
  buyerId: string;
  sellerId: string;
  listingId: string;
  amount: number;
  currency: string;
  commission: number;
  status: 'pending' | 'processing' | 'held_in_escrow' | 'completed' | 'cancelled' | 'refunded' | 'disputed' | 'awaiting_confirmation';
  paymentMethod: 'card' | 'mobile_money' | 'bank_transfer' | 'wallet' | 'crypto';
  provider: 'stripe' | 'paystack' | 'flutterwave' | 'coinbase' | 'mpesa' | 'mtn';
  providerTransactionId?: string;
  escrowTransactionId?: string;
  escrowReleaseDate?: string;
  disputeReason?: string;
  refundReason?: string;
  metadata?: {
    buyerConfirmed?: boolean;
    sellerConfirmed?: boolean;
    sellerShipped?: boolean;
    trackingNumber?: string;
    deliveryConfirmed?: boolean;
    originalAmount?: number;
    fee?: number;
    confirmationDeadline?: string;
    offerId?: string;
    escrowTransactionId?: string;
    refundReason?: string;
    transactionId?: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface Wallet {
  id: string;
  userId: string;
  balance: number;
  currency: string;
  isActive: boolean;
  transactions: WalletTransaction[];
  createdAt: string;
  updatedAt: string;
}

export interface WalletTransaction {
  id: string;
  walletId: string;
  type: 'deposit' | 'withdrawal' | 'payment' | 'refund' | 'commission';
  amount: number;
  currency: string;
  description: string;
  status: 'pending' | 'completed' | 'failed';
  relatedTransactionId?: string;
  createdAt: string;
}

export interface PaymentMethod {
  id: string;
  userId: string;
  type: 'card' | 'bank_account' | 'mobile_money' | 'wallet';
  provider: string;
  last4?: string;
  brand?: string;
  expiryMonth?: number;
  expiryYear?: number;
  accountName?: string;
  bankName?: string;
  phoneNumber?: string;
  isDefault: boolean;
  isActive: boolean;
  createdAt: string;
}

export interface EscrowTransaction {
  id: string;
  transactionId: string;
  listingId: string;
  buyerId: string;
  sellerId: string;
  amount: number;
  currency: string;
  commission: number;
  holdUntil: string;
  releaseConditions: {
    buyerConfirmation: boolean;
    sellerConfirmation: boolean;
    autoReleaseAfterDays: number;
    requiresSellerShipping: boolean;
    requiresAdminApproval?: boolean;
    riskLevel?: 'low' | 'medium' | 'high';
  };
  confirmations: {
    buyerConfirmed: boolean;
    buyerConfirmedAt?: string;
    sellerConfirmed: boolean;
    sellerConfirmedAt?: string;
    adminApproved?: boolean;
    adminApprovedAt?: string;
    adminApprovedBy?: string;
  };
  status: 'held' | 'released' | 'disputed' | 'refunded' | 'expired' | 'pending_admin_approval' | 'flagged';
  releasedAt?: string;
  releasedBy?: 'buyer' | 'seller' | 'admin' | 'superadmin' | 'auto' | 'dual_confirmation';
  disputeDeadline: string;
  autoReleaseDate: string;
  riskScore?: number;
  flaggedReason?: string;
  auditLog: AuditLogEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface PaymentDispute {
  id: string;
  transactionId: string;
  initiatedBy: string;
  reason: 'not_received' | 'not_as_described' | 'damaged' | 'fraud' | 'other';
  description: string;
  evidence: {
    images?: string[];
    documents?: string[];
    messages?: string[];
  };
  status: 'open' | 'under_review' | 'resolved' | 'closed';
  resolution?: {
    outcome: 'refund_buyer' | 'release_to_seller' | 'partial_refund' | 'no_action';
    amount?: number;
    reason: string;
    resolvedBy: string;
    resolvedAt: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface CurrencyRate {
  from: string;
  to: string;
  rate: number;
  lastUpdated: string;
}

export interface PaymentConfig {
  providers: {
    stripe: {
      enabled: boolean;
      publicKey: string;
      supportedRegions: string[];
      supportedCurrencies: string[];
    };
    paystack: {
      enabled: boolean;
      publicKey: string;
      supportedRegions: string[];
      supportedCurrencies: string[];
    };
    flutterwave: {
      enabled: boolean;
      publicKey: string;
      supportedRegions: string[];
      supportedCurrencies: string[];
    };
  };
  commissionRate: number;
  escrowSettings: {
    defaultHoldDays: number;
    autoReleaseEnabled: boolean;
    requireBuyerConfirmation: boolean;
  };
  supportedCurrencies: string[];
  minimumTransactionAmount: number;
}

export interface AdminPaymentStats {
  totalTransactions: number;
  totalVolume: number;
  totalCommission: number;
  pendingTransactions: number;
  disputedTransactions: number;
  refundedTransactions: number;
  averageTransactionValue: number;
  topPaymentMethods: { method: string; count: number; percentage: number }[];
  monthlyGrowth: number;
}

export interface Offer {
  id: string;
  listingId: string;
  buyerId: string;
  buyerName: string;
  sellerId: string;
  amount: number;
  originalPrice: number;
  message?: string;
  status: 'pending' | 'accepted' | 'rejected' | 'countered' | 'expired';
  expiresAt: string;
  counterOffer?: {
    amount: number;
    message?: string;
    createdAt: string;
  };
  transactionId?: string;
  escrowId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  action: string;
  performedBy: string;
  performedByRole: string;
  details: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
}

export interface AdminRole {
  id: string;
  name: string;
  permissions: AdminPermission[];
  description: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CompanyBankAccount {
  id: string;
  accountName: string;
  accountNumber: string;
  bankName: string;
  routingNumber?: string;
  swiftCode?: string;
  currency: string;
  isActive: boolean;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
  lastModifiedBy: string;
}

export interface EscrowConfirmation {
  id: string;
  escrowId: string;
  userId: string;
  userType: 'buyer' | 'seller';
  confirmed: boolean;
  confirmedAt?: string;
  notes?: string;
  ipAddress?: string;
  deviceInfo?: string;
}

export interface AdminPermission {
  id: string;
  name: string;
  resource: string;
  action: 'create' | 'read' | 'update' | 'delete' | 'approve' | 'reject' | 'suspend';
  description: string;
}

export interface SecuritySettings {
  twoFactorRequired: boolean;
  sessionTimeout: number; // minutes
  maxLoginAttempts: number;
  lockoutDuration: number; // minutes
  passwordMinLength: number;
  requirePasswordChange: boolean;
  allowedIpRanges?: string[];
}

export interface RiskAssessment {
  transactionId: string;
  riskScore: number; // 0-100
  riskLevel: 'low' | 'medium' | 'high';
  factors: {
    userHistory: number;
    transactionAmount: number;
    locationRisk: number;
    paymentMethodRisk: number;
    velocityRisk: number;
  };
  recommendations: string[];
  requiresManualReview: boolean;
  createdAt: string;
}

export interface ComplianceRecord {
  id: string;
  transactionId: string;
  kycStatus: 'pending' | 'verified' | 'rejected';
  amlStatus: 'clear' | 'flagged' | 'under_review';
  sanctionsCheck: 'clear' | 'flagged';
  documents: {
    type: string;
    url: string;
    verified: boolean;
    verifiedAt?: string;
  }[];
  complianceOfficer?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}