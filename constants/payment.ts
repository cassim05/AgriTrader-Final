import { PaymentConfig } from '@/types';

// Enhanced Payment Configuration
export const PAYMENT_CONFIG: PaymentConfig = {
  providers: {
    stripe: {
      enabled: true,
      publicKey: 'pk_test_51234567890abcdef', // Sandbox key
      supportedRegions: ['US', 'CA', 'GB', 'AU', 'EU'],
      supportedCurrencies: ['USD', 'CAD', 'GBP', 'EUR', 'AUD']
    },
    paystack: {
      enabled: true,
      publicKey: 'pk_test_abcdef1234567890', // Sandbox key
      supportedRegions: ['NG', 'GH', 'ZA', 'KE'],
      supportedCurrencies: ['NGN', 'GHS', 'ZAR', 'KES']
    },
    flutterwave: {
      enabled: true,
      publicKey: 'FLWPUBK_TEST-1234567890abcdef', // Sandbox key
      supportedRegions: ['NG', 'GH', 'KE', 'UG', 'TZ', 'RW'],
      supportedCurrencies: ['NGN', 'GHS', 'KES', 'UGX', 'TZS', 'RWF', 'USD']
    }
  },
  commissionRate: 0.05, // 5% commission
  escrowSettings: {
    defaultHoldDays: 7,
    autoReleaseEnabled: true,
    requireBuyerConfirmation: true
  },
  supportedCurrencies: ['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'NGN', 'GHS', 'ZAR', 'KES'],
  minimumTransactionAmount: 1.00
};

export const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: '$',
  EUR: '€',
  GBP: '£',
  CAD: 'C$',
  AUD: 'A$',
  NGN: '₦',
  GHS: '₵',
  ZAR: 'R',
  KES: 'KSh'
};

export const MOBILE_MONEY_PROVIDERS = {
  mpesa: {
    name: 'M-Pesa',
    countries: ['KE', 'TZ', 'UG'],
    currencies: ['KES', 'TZS', 'UGX']
  },
  mtn: {
    name: 'MTN Mobile Money',
    countries: ['GH', 'UG', 'RW', 'CI'],
    currencies: ['GHS', 'UGX', 'RWF', 'XOF']
  },
  airtel: {
    name: 'Airtel Money',
    countries: ['KE', 'UG', 'TZ', 'RW'],
    currencies: ['KES', 'UGX', 'TZS', 'RWF']
  }
};

export const PAYMENT_METHODS = [
  { id: 'card', name: 'Credit/Debit Card', icon: 'CreditCard' },
  { id: 'mobile_money', name: 'Mobile Money', icon: 'Smartphone' },
  { id: 'bank_transfer', name: 'Bank Transfer', icon: 'Building2' },
  { id: 'wallet', name: 'AgriTrader Wallet', icon: 'Wallet' }
];

export const TRANSACTION_FEES = {
  card: 0.029, // 2.9%
  mobile_money: 0.015, // 1.5%
  bank_transfer: 0.01, // 1%
  wallet: 0 // Free
};

export const ESCROW_TERMS = {
  defaultHoldDays: 7,
  maxHoldDays: 30,
  autoReleaseEnabled: true,
  disputeWindowDays: 14
};

// Legacy pricing structure for backward compatibility
export const PRICING = {
  PREMIUM_LISTING_7_DAYS: 9.99,
  PREMIUM_LISTING_30_DAYS: 29.99,
  VERIFICATION_BADGE: 49.99,
  SUBSCRIPTION_PREMIUM_MONTHLY: 19.99,
  SUBSCRIPTION_PREMIUM_YEARLY: 199.99,
  SUBSCRIPTION_PRO_MONTHLY: 39.99,
  SUBSCRIPTION_PRO_YEARLY: 399.99,
  MINIMUM_DONATION: 5.00,
};

export const SUBSCRIPTION_PLANS = {
  basic: {
    name: 'Basic',
    price: 0,
    features: [
      'Up to 5 listings per month',
      'Basic support',
      'Standard listing visibility'
    ],
  },
  premium: {
    name: 'Premium',
    monthlyPrice: PRICING.SUBSCRIPTION_PREMIUM_MONTHLY,
    yearlyPrice: PRICING.SUBSCRIPTION_PREMIUM_YEARLY,
    features: [
      'Unlimited listings',
      'Priority support',
      'Enhanced listing visibility',
      'Analytics dashboard',
      'Featured badge'
    ],
  },
  pro: {
    name: 'Pro',
    monthlyPrice: PRICING.SUBSCRIPTION_PRO_MONTHLY,
    yearlyPrice: PRICING.SUBSCRIPTION_PRO_YEARLY,
    features: [
      'Everything in Premium',
      'Advanced analytics',
      'Custom branding',
      'API access',
      'Dedicated account manager',
      'Bulk listing tools'
    ],
  },
};

export const VERIFICATION_TYPES = {
  breeder: {
    name: 'Verified Breeder',
    description: 'Professional breeder with verified credentials',
    price: PRICING.VERIFICATION_BADGE,
    badge: '🏆',
    color: '#FFD700',
  },
  shelter: {
    name: 'Verified Shelter',
    description: 'Registered animal shelter or rescue organization',
    price: PRICING.VERIFICATION_BADGE,
    badge: '🏠',
    color: '#4CAF50',
  },
  rescue: {
    name: 'Verified Rescue',
    description: 'Certified animal rescue organization',
    price: PRICING.VERIFICATION_BADGE,
    badge: '❤️',
    color: '#E91E63',
  },
};

export const PREMIUM_LISTING_PRICES = {
  '7': 4.99,
  '30': 14.99,
  '90': 39.99
};

export const VERIFICATION_PRICES = {
  breeder: 49.99,
  shelter: 29.99,
  rescue: 19.99
};