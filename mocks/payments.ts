import { Transaction, Wallet, WalletTransaction, PaymentMethod, EscrowTransaction, PaymentDispute, AdminPaymentStats } from '@/types';

export const mockTransactions: Transaction[] = [
  {
    id: 'txn_001',
    buyerId: 'user_001',
    sellerId: 'user_002',
    listingId: '1',
    amount: 1200,
    currency: 'USD',
    commission: 60,
    status: 'completed',
    paymentMethod: 'card',
    provider: 'stripe',
    providerTransactionId: 'pi_1234567890',
    metadata: {
      buyerConfirmed: true,
      sellerShipped: true,
      deliveryConfirmed: true
    },
    createdAt: '2025-08-01T10:00:00Z',
    updatedAt: '2025-08-01T15:30:00Z'
  },
  {
    id: 'txn_002',
    buyerId: 'user_003',
    sellerId: 'user_004',
    listingId: '7',
    amount: 1200,
    currency: 'USD',
    commission: 60,
    status: 'held_in_escrow',
    paymentMethod: 'wallet',
    provider: 'stripe',
    escrowReleaseDate: '2025-08-10T10:00:00Z',
    metadata: {
      buyerConfirmed: false,
      sellerShipped: true,
      trackingNumber: 'TRK123456789'
    },
    createdAt: '2025-08-03T09:00:00Z',
    updatedAt: '2025-08-03T09:00:00Z'
  },
  {
    id: 'txn_003',
    buyerId: 'user_005',
    sellerId: 'user_006',
    listingId: '12',
    amount: 1500,
    currency: 'USD',
    commission: 75,
    status: 'disputed',
    paymentMethod: 'mobile_money',
    provider: 'paystack',
    disputeReason: 'not_as_described',
    metadata: {
      buyerConfirmed: false,
      sellerShipped: true,
      deliveryConfirmed: true
    },
    createdAt: '2025-07-28T14:00:00Z',
    updatedAt: '2025-08-02T11:00:00Z'
  }
];

export const mockWallets: Wallet[] = [
  {
    id: 'wallet_001',
    userId: 'user_001',
    balance: 250.75,
    currency: 'USD',
    isActive: true,
    transactions: [
      {
        id: 'wtxn_001',
        walletId: 'wallet_001',
        type: 'deposit',
        amount: 500,
        currency: 'USD',
        description: 'Wallet top-up via card',
        status: 'completed',
        createdAt: '2025-07-25T10:00:00Z'
      },
      {
        id: 'wtxn_002',
        walletId: 'wallet_001',
        type: 'payment',
        amount: -249.25,
        currency: 'USD',
        description: 'Payment for Golden Retriever Puppies',
        status: 'completed',
        relatedTransactionId: 'txn_002',
        createdAt: '2025-08-03T09:00:00Z'
      }
    ],
    createdAt: '2025-07-20T08:00:00Z',
    updatedAt: '2025-08-03T09:00:00Z'
  }
];

export const mockPaymentMethods: PaymentMethod[] = [
  {
    id: 'pm_001',
    userId: 'user_001',
    type: 'card',
    provider: 'stripe',
    last4: '4242',
    brand: 'visa',
    expiryMonth: 12,
    expiryYear: 2027,
    isDefault: true,
    isActive: true,
    createdAt: '2025-07-20T08:00:00Z'
  },
  {
    id: 'pm_002',
    userId: 'user_001',
    type: 'mobile_money',
    provider: 'mpesa',
    phoneNumber: '+254712345678',
    isDefault: false,
    isActive: true,
    createdAt: '2025-07-22T10:00:00Z'
  },
  {
    id: 'pm_003',
    userId: 'user_001',
    type: 'bank_account',
    provider: 'stripe',
    accountName: 'John Doe',
    bankName: 'Chase Bank',
    last4: '1234',
    isDefault: false,
    isActive: true,
    createdAt: '2025-07-25T14:00:00Z'
  }
];

export const mockEscrowTransactions: EscrowTransaction[] = [
  {
    id: 'escrow_001',
    transactionId: 'txn_002',
    amount: 1200,
    currency: 'USD',
    holdUntil: '2025-08-10T10:00:00Z',
    releaseConditions: {
      buyerConfirmation: true,
      autoReleaseAfterDays: 7,
      requiresSellerShipping: true
    },
    status: 'held',
    createdAt: '2025-08-03T09:00:00Z'
  }
];

export const mockPaymentDisputes: PaymentDispute[] = [
  {
    id: 'dispute_001',
    transactionId: 'txn_003',
    initiatedBy: 'user_005',
    reason: 'not_as_described',
    description: 'The dog received does not match the description. Different breed and age than advertised.',
    evidence: {
      images: [
        'https://images.unsplash.com/photo-1551717743-49959800b1f6?q=80&w=400',
        'https://images.unsplash.com/photo-1605568427561-40dd23c2acea?q=80&w=400'
      ],
      messages: ['Initial conversation screenshots', 'Veterinary report']
    },
    status: 'under_review',
    createdAt: '2025-08-02T11:00:00Z',
    updatedAt: '2025-08-02T11:00:00Z'
  }
];

export const mockAdminPaymentStats: AdminPaymentStats = {
  totalTransactions: 1247,
  totalVolume: 156780.50,
  totalCommission: 7839.03,
  pendingTransactions: 23,
  disputedTransactions: 5,
  refundedTransactions: 12,
  averageTransactionValue: 125.75,
  topPaymentMethods: [
    { method: 'card', count: 789, percentage: 63.3 },
    { method: 'wallet', count: 234, percentage: 18.8 },
    { method: 'mobile_money', count: 156, percentage: 12.5 },
    { method: 'bank_transfer', count: 68, percentage: 5.4 }
  ],
  monthlyGrowth: 12.5
};

export const mockCurrencyRates = {
  USD: { EUR: 0.85, GBP: 0.73, CAD: 1.25, NGN: 411.50, KES: 110.25 },
  EUR: { USD: 1.18, GBP: 0.86, CAD: 1.47, NGN: 485.77, KES: 130.09 },
  GBP: { USD: 1.37, EUR: 1.16, CAD: 1.71, NGN: 564.06, KES: 151.24 },
  NGN: { USD: 0.0024, EUR: 0.0021, GBP: 0.0018, CAD: 0.003, KES: 0.27 },
  KES: { USD: 0.0091, EUR: 0.0077, GBP: 0.0066, CAD: 0.011, NGN: 3.73 }
};