import AsyncStorage from '@react-native-async-storage/async-storage';
import createContextHook from '@nkzw/create-context-hook';
import { useCallback, useEffect, useState } from 'react';
import { Alert, Platform } from 'react-native';
import { 
  Payment, 
  PaymentIntent, 
  Subscription, 
  PremiumListing, 
  VerificationBadge, 
  User,
  Transaction,
  Wallet,
  PaymentMethod,
  EscrowTransaction,
  PaymentDispute,
  AdminPaymentStats,
  RiskAssessment,
  ComplianceRecord,
  AuditLogEntry
} from '@/types';
import { PAYMENT_CONFIG, CURRENCY_SYMBOLS, TRANSACTION_FEES } from '@/constants/payment';
import { 
  mockTransactions, 
  mockWallets, 
  mockPaymentMethods, 
  mockEscrowTransactions, 
  mockPaymentDisputes,
  mockAdminPaymentStats,
  mockCurrencyRates
} from '@/mocks/payments';

const PAYMENTS_KEY = 'agritrader-payments';
const SUBSCRIPTIONS_KEY = 'agritrader-subscriptions';
const PREMIUM_LISTINGS_KEY = 'agritrader-premium-listings';
const VERIFICATION_BADGES_KEY = 'agritrader-verification-badges';
const TRANSACTIONS_KEY = 'agritrader-transactions';
const WALLET_KEY = 'agritrader-wallet';
const PAYMENT_METHODS_KEY = 'agritrader-payment-methods';
const SELECTED_CURRENCY_KEY = 'agritrader-selected-currency';

export const [PaymentContext, usePayment] = createContextHook(() => {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [premiumListings, setPremiumListings] = useState<PremiumListing[]>([]);
  const [verificationBadges, setVerificationBadges] = useState<VerificationBadge[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [escrowTransactions, setEscrowTransactions] = useState<EscrowTransaction[]>([]);
  const [disputes, setDisputes] = useState<PaymentDispute[]>([]);
  const [currencyRates, setCurrencyRates] = useState<Record<string, Record<string, number>>>(mockCurrencyRates);
  const [selectedCurrency, setSelectedCurrency] = useState<string>('USD');
  const [riskAssessments, setRiskAssessments] = useState<RiskAssessment[]>([]);
  const [complianceRecords, setComplianceRecords] = useState<ComplianceRecord[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadPaymentData();
  }, []);

  const loadPaymentData = async () => {
    try {
      setIsLoading(true);
      
      const [
        paymentsData, 
        subscriptionsData, 
        premiumListingsData, 
        verificationBadgesData,
        transactionsData,
        walletData,
        paymentMethodsData,
        currencyData
      ] = await Promise.all([
        AsyncStorage.getItem(PAYMENTS_KEY),
        AsyncStorage.getItem(SUBSCRIPTIONS_KEY),
        AsyncStorage.getItem(PREMIUM_LISTINGS_KEY),
        AsyncStorage.getItem(VERIFICATION_BADGES_KEY),
        AsyncStorage.getItem(TRANSACTIONS_KEY),
        AsyncStorage.getItem(WALLET_KEY),
        AsyncStorage.getItem(PAYMENT_METHODS_KEY),
        AsyncStorage.getItem(SELECTED_CURRENCY_KEY),
      ]);

      if (paymentsData) setPayments(JSON.parse(paymentsData));
      if (subscriptionsData) setSubscriptions(JSON.parse(subscriptionsData));
      if (premiumListingsData) setPremiumListings(JSON.parse(premiumListingsData));
      if (verificationBadgesData) setVerificationBadges(JSON.parse(verificationBadgesData));
      
      // Load enhanced payment system data
      setTransactions(transactionsData ? JSON.parse(transactionsData) : mockTransactions);
      setWallet(walletData ? JSON.parse(walletData) : mockWallets[0]);
      setPaymentMethods(paymentMethodsData ? JSON.parse(paymentMethodsData) : mockPaymentMethods);
      setEscrowTransactions(mockEscrowTransactions);
      setDisputes(mockPaymentDisputes);
      setSelectedCurrency(currencyData || 'USD');
      
    } catch (error) {
      console.error('Failed to load payment data:', error);
      setError('Failed to load payment data');
    } finally {
      setIsLoading(false);
    }
  };

  const savePaymentData = async () => {
    try {
      await Promise.all([
        AsyncStorage.setItem(PAYMENTS_KEY, JSON.stringify(payments)),
        AsyncStorage.setItem(SUBSCRIPTIONS_KEY, JSON.stringify(subscriptions)),
        AsyncStorage.setItem(PREMIUM_LISTINGS_KEY, JSON.stringify(premiumListings)),
        AsyncStorage.setItem(VERIFICATION_BADGES_KEY, JSON.stringify(verificationBadges)),
        AsyncStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(transactions)),
        AsyncStorage.setItem(WALLET_KEY, JSON.stringify(wallet)),
        AsyncStorage.setItem(PAYMENT_METHODS_KEY, JSON.stringify(paymentMethods)),
        AsyncStorage.setItem(SELECTED_CURRENCY_KEY, selectedCurrency),
      ]);
    } catch (error) {
      console.error('Failed to save payment data:', error);
    }
  };

  const getPreferredProvider = (userRegion: string = 'US') => {
    // Determine best payment provider based on user region
    if (PAYMENT_CONFIG.providers.paystack.supportedRegions.includes(userRegion)) {
      return 'paystack';
    }
    if (PAYMENT_CONFIG.providers.flutterwave.supportedRegions.includes(userRegion)) {
      return 'flutterwave';
    }
    return 'stripe'; // Default fallback
  };

  const getCurrency = (userRegion: string = 'US') => {
    switch (userRegion) {
      case 'ZA': return 'ZAR';
      case 'NG': return 'NGN';
      case 'KE': return 'KES';
      case 'GH': return 'GHS';
      default: return 'USD';
    }
  };

  const createPaymentIntent = async (
    type: Payment['type'],
    amount: number,
    description: string,
    metadata?: Payment['metadata'],
    userRegion?: string
  ): Promise<PaymentIntent> => {
    const provider = getPreferredProvider(userRegion);
    const currency = getCurrency(userRegion);
    
    const paymentIntent: PaymentIntent = {
      id: `pi_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      amount,
      currency,
      type,
      description,
      metadata,
      clientSecret: `pi_${Date.now()}_secret_${Math.random().toString(36).substr(2, 9)}`,
    };

    return paymentIntent;
  };

  const processPayment = async (
    paymentIntent: PaymentIntent,
    userId: string,
    paymentMethodId?: string
  ): Promise<string | null> => {
    try {
      setIsLoading(true);

      // Simulate payment processing delay
      await new Promise(resolve => setTimeout(resolve, 2000));

      // In a real app, this would call the actual payment provider API
      // For demo purposes, we'll simulate a successful payment
      const isSuccess = Math.random() > 0.1; // 90% success rate for demo

      if (!isSuccess) {
        Alert.alert('Payment Failed', 'Your payment could not be processed. Please try again.');
        return null;
      }

      const payment: Payment = {
        id: `pay_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        userId,
        type: paymentIntent.type,
        amount: paymentIntent.amount,
        currency: paymentIntent.currency,
        status: 'paid',
        provider: getPreferredProvider() as Payment['provider'],
        providerTransactionId: `txn_${Date.now()}`,
        description: paymentIntent.description,
        metadata: paymentIntent.metadata,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const updatedPayments = [...payments, payment];
      setPayments(updatedPayments);

      // Process payment-specific logic
      await processPaymentSuccess(payment);
      await savePaymentData();

      return payment.id;
    } catch (error) {
      console.error('Payment processing error:', error);
      Alert.alert('Error', 'Failed to process payment. Please try again.');
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const processPaymentSuccess = async (payment: Payment) => {
    switch (payment.type) {
      case 'premium':
        await handlePremiumListingPayment(payment);
        break;
      case 'subscription':
        await handleSubscriptionPayment(payment);
        break;
      case 'verification':
        await handleVerificationPayment(payment);
        break;
      case 'donation':
        // Donations don't require additional processing
        break;
    }
  };

  const handlePremiumListingPayment = async (payment: Payment) => {
    if (!payment.metadata?.listingId || !payment.metadata?.duration) return;

    const startDate = new Date();
    const endDate = new Date(startDate.getTime() + payment.metadata.duration * 24 * 60 * 60 * 1000);

    const premiumListing: PremiumListing = {
      listingId: payment.metadata.listingId,
      userId: payment.userId,
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      paymentId: payment.id,
      isActive: true,
    };

    const updatedPremiumListings = [...premiumListings, premiumListing];
    setPremiumListings(updatedPremiumListings);
  };

  const handleSubscriptionPayment = async (payment: Payment) => {
    if (!payment.metadata?.subscriptionPlan) return;

    const startDate = new Date();
    const endDate = new Date();
    
    // Determine subscription duration based on plan
    if (payment.metadata.subscriptionPlan.includes('yearly')) {
      endDate.setFullYear(endDate.getFullYear() + 1);
    } else {
      endDate.setMonth(endDate.getMonth() + 1);
    }

    const subscription: Subscription = {
      id: `sub_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      userId: payment.userId,
      plan: payment.metadata.subscriptionPlan.replace('_monthly', '').replace('_yearly', '') as Subscription['plan'],
      status: 'active',
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      autoRenew: true,
      paymentId: payment.id,
    };

    const updatedSubscriptions = [...subscriptions, subscription];
    setSubscriptions(updatedSubscriptions);
  };

  const handleVerificationPayment = async (payment: Payment) => {
    const verificationBadge: VerificationBadge = {
      userId: payment.userId,
      type: (payment.metadata?.verificationType as VerificationBadge['type']) || 'breeder',
      status: 'pending',
      paymentId: payment.id,
    };

    const updatedVerificationBadges = [...verificationBadges, verificationBadge];
    setVerificationBadges(updatedVerificationBadges);
  };

  const getUserPayments = useCallback((userId: string) => {
    return payments.filter(payment => payment.userId === userId);
  }, [payments]);

  const getUserSubscription = useCallback((userId: string) => {
    return subscriptions.find(sub => sub.userId === userId && sub.status === 'active');
  }, [subscriptions]);

  const getUserVerificationBadge = useCallback((userId: string) => {
    return verificationBadges.find(badge => badge.userId === userId && badge.status === 'verified');
  }, [verificationBadges]);

  const isListingPremium = useCallback((listingId: string) => {
    const premiumListing = premiumListings.find(pl => 
      pl.listingId === listingId && 
      pl.isActive && 
      new Date(pl.endDate) > new Date()
    );
    return !!premiumListing;
  }, [premiumListings]);

  const getPremiumListingEndDate = useCallback((listingId: string) => {
    const premiumListing = premiumListings.find(pl => 
      pl.listingId === listingId && 
      pl.isActive && 
      new Date(pl.endDate) > new Date()
    );
    return premiumListing?.endDate;
  }, [premiumListings]);

  const cancelSubscription = async (subscriptionId: string) => {
    try {
      const updatedSubscriptions = subscriptions.map(sub =>
        sub.id === subscriptionId
          ? { ...sub, status: 'cancelled' as const, autoRenew: false }
          : sub
      );
      setSubscriptions(updatedSubscriptions);
      await savePaymentData();
      return true;
    } catch (error) {
      console.error('Cancel subscription error:', error);
      return false;
    }
  };

  const refundPayment = async (paymentId: string) => {
    try {
      const updatedPayments = payments.map(payment =>
        payment.id === paymentId
          ? { ...payment, status: 'refunded' as const, updatedAt: new Date().toISOString() }
          : payment
      );
      setPayments(updatedPayments);
      await savePaymentData();
      return true;
    } catch (error) {
      console.error('Refund payment error:', error);
      return false;
    }
  };

  // Enhanced payment system methods
  const convertCurrency = (amount: number, fromCurrency: string, toCurrency: string): number => {
    if (fromCurrency === toCurrency) return amount;
    const rate = currencyRates[fromCurrency]?.[toCurrency];
    return rate ? amount * rate : amount;
  };

  const formatCurrency = (amount: number, currency: string = selectedCurrency): string => {
    const symbol = CURRENCY_SYMBOLS[currency] || currency;
    return `${symbol}${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const createTransaction = async (transactionData: Partial<Transaction>): Promise<string> => {
    try {
      setIsLoading(true);
      setError(null);

      const newTransaction: Transaction = {
        id: `txn_${Date.now()}`,
        buyerId: transactionData.buyerId!,
        sellerId: transactionData.sellerId!,
        listingId: transactionData.listingId!,
        amount: transactionData.amount!,
        currency: transactionData.currency || selectedCurrency,
        commission: transactionData.amount! * PAYMENT_CONFIG.commissionRate,
        status: 'pending',
        paymentMethod: transactionData.paymentMethod!,
        provider: transactionData.provider!,
        metadata: transactionData.metadata || {},
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      const updatedTransactions = [...transactions, newTransaction];
      setTransactions(updatedTransactions);
      await AsyncStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(updatedTransactions));

      return newTransaction.id;
    } catch (error) {
      console.error('Error creating transaction:', error);
      setError('Failed to create transaction');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const updateTransactionStatus = async (transactionId: string, status: Transaction['status'], metadata?: Partial<Transaction['metadata']>) => {
    try {
      const updatedTransactions = transactions.map(txn => 
        txn.id === transactionId 
          ? { 
              ...txn, 
              status, 
              metadata: { ...txn.metadata, ...metadata },
              updatedAt: new Date().toISOString() 
            }
          : txn
      );
      
      setTransactions(updatedTransactions);
      await AsyncStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(updatedTransactions));
    } catch (error) {
      console.error('Error updating transaction status:', error);
      setError('Failed to update transaction');
    }
  };

  const updateWalletBalance = async (amount: number, type: 'deposit' | 'withdrawal' | 'payment' | 'refund' = 'deposit') => {
    if (!wallet) return;

    try {
      const newTransaction = {
        id: `wtxn_${Date.now()}`,
        walletId: wallet.id,
        type,
        amount,
        currency: wallet.currency,
        description: `Wallet ${type}`,
        status: 'completed' as const,
        createdAt: new Date().toISOString()
      };

      const updatedWallet: Wallet = {
        ...wallet,
        balance: wallet.balance + amount,
        transactions: [...wallet.transactions, newTransaction],
        updatedAt: new Date().toISOString()
      };

      setWallet(updatedWallet);
      await AsyncStorage.setItem(WALLET_KEY, JSON.stringify(updatedWallet));
    } catch (error) {
      console.error('Error updating wallet balance:', error);
      setError('Failed to update wallet');
    }
  };

  const addPaymentMethod = async (methodData: Omit<PaymentMethod, 'id' | 'createdAt'>) => {
    try {
      const newMethod: PaymentMethod = {
        ...methodData,
        id: `pm_${Date.now()}`,
        createdAt: new Date().toISOString()
      };

      const updatedMethods = [...paymentMethods, newMethod];
      setPaymentMethods(updatedMethods);
      await AsyncStorage.setItem(PAYMENT_METHODS_KEY, JSON.stringify(updatedMethods));
    } catch (error) {
      console.error('Error adding payment method:', error);
      setError('Failed to add payment method');
    }
  };

  const removePaymentMethod = async (methodId: string) => {
    try {
      const updatedMethods = paymentMethods.filter(method => method.id !== methodId);
      setPaymentMethods(updatedMethods);
      await AsyncStorage.setItem(PAYMENT_METHODS_KEY, JSON.stringify(updatedMethods));
    } catch (error) {
      console.error('Error removing payment method:', error);
      setError('Failed to remove payment method');
    }
  };

  const setDefaultPaymentMethod = async (methodId: string) => {
    try {
      const updatedMethods = paymentMethods.map(method => ({
        ...method,
        isDefault: method.id === methodId
      }));
      
      setPaymentMethods(updatedMethods);
      await AsyncStorage.setItem(PAYMENT_METHODS_KEY, JSON.stringify(updatedMethods));
    } catch (error) {
      console.error('Error setting default payment method:', error);
      setError('Failed to set default payment method');
    }
  };

  const createDispute = async (disputeData: Omit<PaymentDispute, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const newDispute: PaymentDispute = {
        ...disputeData,
        id: `dispute_${Date.now()}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      setDisputes(prev => [...prev, newDispute]);
      await updateTransactionStatus(disputeData.transactionId, 'disputed');
    } catch (error) {
      console.error('Error creating dispute:', error);
      setError('Failed to create dispute');
    }
  };

  const processEnhancedPayment = async (
    amount: number,
    paymentMethodId: string,
    listingId: string,
    sellerId: string,
    buyerId: string
  ): Promise<{ success: boolean; transactionId?: string; error?: string }> => {
    try {
      setIsLoading(true);
      setError(null);

      const paymentMethod = paymentMethods.find(pm => pm.id === paymentMethodId);
      if (!paymentMethod) {
        throw new Error('Payment method not found');
      }

      // Calculate fees
      const fee = amount * TRANSACTION_FEES[paymentMethod.type as keyof typeof TRANSACTION_FEES];
      const totalAmount = amount + fee;

      // Simulate payment processing delay
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Map payment method type to transaction type
      const transactionPaymentMethod: Transaction['paymentMethod'] = 
        paymentMethod.type === 'bank_account' ? 'bank_transfer' : paymentMethod.type as Transaction['paymentMethod'];

      // Create transaction
      const transactionId = await createTransaction({
        buyerId,
        sellerId,
        listingId,
        amount: totalAmount,
        currency: selectedCurrency,
        paymentMethod: transactionPaymentMethod,
        provider: paymentMethod.provider as any,
        metadata: {
          originalAmount: amount,
          fee: fee
        }
      });

      // If using wallet, deduct balance
      if (transactionPaymentMethod === 'wallet' && wallet) {
        if (wallet.balance < totalAmount) {
          throw new Error('Insufficient wallet balance');
        }
        await updateWalletBalance(-totalAmount, 'payment');
      }

      return { success: true, transactionId };
    } catch (error) {
      console.error('Payment processing error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Payment failed';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };

  // Escrow Payment Processing
  const processEscrowPayment = async (
    amount: number,
    paymentMethodId: string,
    listingId: string,
    sellerId: string,
    buyerId: string,
    offerId?: string
  ): Promise<{ success: boolean; transactionId?: string; escrowId?: string; error?: string }> => {
    try {
      setIsLoading(true);
      setError(null);

      // Validate payment method
      const paymentMethod = paymentMethods.find(pm => pm.id === paymentMethodId) || 
        { id: paymentMethodId, type: paymentMethodId as any, provider: 'stripe' };

      // Calculate commission and fees
      const commission = amount * PAYMENT_CONFIG.commissionRate;
      const fee = amount * TRANSACTION_FEES[paymentMethod.type as keyof typeof TRANSACTION_FEES];
      const totalAmount = amount + fee;

      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Create main transaction
      const transactionId = await createTransaction({
        buyerId,
        sellerId,
        listingId,
        amount: totalAmount,
        currency: selectedCurrency,
        paymentMethod: paymentMethod.type === 'bank_account' ? 'bank_transfer' : paymentMethod.type as Transaction['paymentMethod'],
        provider: paymentMethod.provider as any,
        metadata: {
          originalAmount: amount,
          fee: fee,
          offerId: offerId,
          confirmationDeadline: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString() // 3 days
        }
      });

      // Create escrow transaction
      const escrowId = await createEscrowTransaction({
        transactionId,
        listingId,
        buyerId,
        sellerId,
        amount: totalAmount,
        commission
      });

      // Update transaction status to held in escrow
      await updateTransactionStatus(transactionId, 'held_in_escrow', {
        escrowTransactionId: escrowId
      });

      // If using wallet, deduct balance
      if (paymentMethod.type === 'wallet' && wallet) {
        if (wallet.balance < totalAmount) {
          throw new Error('Insufficient wallet balance');
        }
        await updateWalletBalance(-totalAmount, 'payment');
      }

      return { success: true, transactionId, escrowId };
    } catch (error) {
      console.error('Escrow payment processing error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Escrow payment failed';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };

  const createEscrowTransaction = async (escrowData: {
    transactionId: string;
    listingId: string;
    buyerId: string;
    sellerId: string;
    amount: number;
    commission: number;
  }): Promise<string> => {
    try {
      // Perform risk assessment
      const riskAssessment = await assessTransactionRisk({
        transactionId: escrowData.transactionId,
        buyerId: escrowData.buyerId,
        sellerId: escrowData.sellerId,
        amount: escrowData.amount
      });

      const holdDays = PAYMENT_CONFIG.escrowSettings.defaultHoldDays;
      const autoReleaseDate = new Date(Date.now() + holdDays * 24 * 60 * 60 * 1000);
      const disputeDeadline = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000); // 14 days for disputes

      // Determine if admin approval is required based on risk
      const requiresAdminApproval = riskAssessment.riskLevel === 'high' || riskAssessment.requiresManualReview;
      const initialStatus: EscrowTransaction['status'] = requiresAdminApproval ? 'pending_admin_approval' : 'held';

      const escrowTransaction: EscrowTransaction = {
        id: `escrow_${Date.now()}`,
        transactionId: escrowData.transactionId,
        listingId: escrowData.listingId,
        buyerId: escrowData.buyerId,
        sellerId: escrowData.sellerId,
        amount: escrowData.amount,
        currency: selectedCurrency,
        commission: escrowData.commission,
        holdUntil: autoReleaseDate.toISOString(),
        releaseConditions: {
          buyerConfirmation: true,
          sellerConfirmation: true,
          autoReleaseAfterDays: holdDays,
          requiresSellerShipping: false,
          requiresAdminApproval,
          riskLevel: riskAssessment.riskLevel
        },
        confirmations: {
          buyerConfirmed: false,
          sellerConfirmed: false,
          adminApproved: !requiresAdminApproval // Auto-approve low risk transactions
        },
        status: initialStatus,
        disputeDeadline: disputeDeadline.toISOString(),
        autoReleaseDate: autoReleaseDate.toISOString(),
        riskScore: riskAssessment.riskScore,
        auditLog: [{
          id: `audit_${Date.now()}`,
          timestamp: new Date().toISOString(),
          action: 'escrow_created',
          performedBy: 'system',
          performedByRole: 'system',
          details: {
            riskScore: riskAssessment.riskScore,
            riskLevel: riskAssessment.riskLevel,
            requiresAdminApproval
          }
        }],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      const updatedEscrowTransactions = [...escrowTransactions, escrowTransaction];
      setEscrowTransactions(updatedEscrowTransactions);

      // Store risk assessment
      setRiskAssessments(prev => [...prev, riskAssessment]);

      // Create compliance record for high-risk transactions
      if (riskAssessment.riskLevel === 'high') {
        await createComplianceRecord(escrowData.transactionId, escrowData.buyerId, escrowData.sellerId);
      }

      return escrowTransaction.id;
    } catch (error) {
      console.error('Error creating escrow transaction:', error);
      throw error;
    }
  };

  const confirmTransaction = async (
    escrowId: string,
    userId: string,
    userType: 'buyer' | 'seller'
  ): Promise<{ success: boolean; released?: boolean; error?: string }> => {
    try {
      setIsLoading(true);
      setError(null);

      const escrowTransaction = escrowTransactions.find(et => et.id === escrowId);
      if (!escrowTransaction) {
        throw new Error('Escrow transaction not found');
      }

      // Verify user authorization
      if ((userType === 'buyer' && escrowTransaction.buyerId !== userId) ||
          (userType === 'seller' && escrowTransaction.sellerId !== userId)) {
        throw new Error('Unauthorized to confirm this transaction');
      }

      // Check if transaction requires admin approval first
      if (escrowTransaction.releaseConditions.requiresAdminApproval && !escrowTransaction.confirmations.adminApproved) {
        throw new Error('Transaction requires admin approval before confirmation');
      }

      // Update confirmations
      const updatedConfirmations = {
        ...escrowTransaction.confirmations,
        [`${userType}Confirmed`]: true,
        [`${userType}ConfirmedAt`]: new Date().toISOString()
      };

      // Check if both parties have confirmed and admin has approved (if required)
      const bothConfirmed = updatedConfirmations.buyerConfirmed && updatedConfirmations.sellerConfirmed;
      const adminApprovalSatisfied = !escrowTransaction.releaseConditions.requiresAdminApproval || updatedConfirmations.adminApproved;
      const canRelease = bothConfirmed && adminApprovalSatisfied;

      let newStatus: EscrowTransaction['status'] = escrowTransaction.status;
      let releasedBy: EscrowTransaction['releasedBy'] | undefined;
      let releasedAt: string | undefined;

      if (canRelease) {
        newStatus = 'released';
        releasedBy = 'dual_confirmation';
        releasedAt = new Date().toISOString();

        // Process commission and seller payment
        await processEscrowRelease(escrowTransaction);
      }

      // Add audit log entry
      const auditEntry: AuditLogEntry = {
        id: `audit_${Date.now()}`,
        timestamp: new Date().toISOString(),
        action: `${userType}_confirmed`,
        performedBy: userId,
        performedByRole: userType,
        details: {
          escrowId,
          bothConfirmed,
          canRelease,
          newStatus
        }
      };

      // Update escrow transaction
      const updatedEscrowTransactions = escrowTransactions.map(et =>
        et.id === escrowId
          ? {
              ...et,
              confirmations: updatedConfirmations,
              status: newStatus,
              releasedBy,
              releasedAt,
              auditLog: [...et.auditLog, auditEntry],
              updatedAt: new Date().toISOString()
            }
          : et
      );
      setEscrowTransactions(updatedEscrowTransactions);

      // Update main transaction status
      if (canRelease) {
        await updateTransactionStatus(escrowTransaction.transactionId, 'completed');
      } else {
        await updateTransactionStatus(escrowTransaction.transactionId, 'awaiting_confirmation');
      }

      return { success: true, released: canRelease };
    } catch (error) {
      console.error('Error confirming transaction:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to confirm transaction';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };

  const processEscrowRelease = async (escrowTransaction: EscrowTransaction) => {
    try {
      const sellerAmount = escrowTransaction.amount - escrowTransaction.commission;
      const commissionAmount = escrowTransaction.commission;

      // Add commission to company wallet (simulated)
      console.log(`Commission collected: ${commissionAmount} ${escrowTransaction.currency}`);

      // Transfer to seller (in real app, this would be an actual transfer)
      console.log(`Released to seller: ${sellerAmount} ${escrowTransaction.currency}`);

      // Create wallet transactions for audit trail
      const commissionTransaction = {
        id: `commission_${Date.now()}`,
        walletId: 'company_wallet',
        type: 'commission' as const,
        amount: commissionAmount,
        currency: escrowTransaction.currency,
        description: `Commission from transaction ${escrowTransaction.transactionId}`,
        status: 'completed' as const,
        relatedTransactionId: escrowTransaction.transactionId,
        createdAt: new Date().toISOString()
      };

      console.log('Commission transaction recorded:', commissionTransaction);
    } catch (error) {
      console.error('Error processing escrow release:', error);
      throw error;
    }
  };

  const refundEscrowTransaction = async (
    escrowId: string,
    reason: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      setIsLoading(true);
      setError(null);

      const escrowTransaction = escrowTransactions.find(et => et.id === escrowId);
      if (!escrowTransaction) {
        throw new Error('Escrow transaction not found');
      }

      // Update escrow status
      const updatedEscrowTransactions = escrowTransactions.map(et =>
        et.id === escrowId
          ? {
              ...et,
              status: 'refunded' as const,
              releasedBy: 'admin' as const,
              releasedAt: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            }
          : et
      );
      setEscrowTransactions(updatedEscrowTransactions);

      // Update main transaction
      await updateTransactionStatus(escrowTransaction.transactionId, 'refunded', {
        refundReason: reason
      });

      // Process refund to buyer (full amount, no commission)
      if (wallet && escrowTransaction.buyerId === wallet.userId) {
        await updateWalletBalance(escrowTransaction.amount, 'refund');
      }

      console.log(`Refunded ${escrowTransaction.amount} ${escrowTransaction.currency} to buyer`);

      return { success: true };
    } catch (error) {
      console.error('Error processing escrow refund:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to process refund';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };

  const getEscrowTransactionByTransactionId = (transactionId: string): EscrowTransaction | undefined => {
    return escrowTransactions.find(et => et.transactionId === transactionId);
  };

  const getUserEscrowTransactions = (userId: string): EscrowTransaction[] => {
    return escrowTransactions.filter(et => et.buyerId === userId || et.sellerId === userId);
  };

  const updateSelectedCurrency = async (currency: string) => {
    try {
      setSelectedCurrency(currency);
      await AsyncStorage.setItem(SELECTED_CURRENCY_KEY, currency);
    } catch (error) {
      console.error('Error updating currency:', error);
    }
  };

  // Risk Assessment and Compliance
  const assessTransactionRisk = async (data: {
    transactionId: string;
    buyerId: string;
    sellerId: string;
    amount: number;
  }): Promise<RiskAssessment> => {
    try {
      // Simulate risk assessment algorithm
      const userHistoryScore = Math.random() * 30; // 0-30 points
      const amountScore = Math.min(data.amount / 1000 * 20, 40); // 0-40 points based on amount
      const locationScore = Math.random() * 15; // 0-15 points
      const paymentMethodScore = Math.random() * 10; // 0-10 points
      const velocityScore = Math.random() * 5; // 0-5 points
      
      const totalScore = userHistoryScore + amountScore + locationScore + paymentMethodScore + velocityScore;
      
      let riskLevel: 'low' | 'medium' | 'high';
      let requiresManualReview = false;
      const recommendations: string[] = [];
      
      if (totalScore < 30) {
        riskLevel = 'low';
        recommendations.push('Transaction approved for automatic processing');
      } else if (totalScore < 70) {
        riskLevel = 'medium';
        recommendations.push('Monitor transaction closely');
        recommendations.push('Consider additional verification');
      } else {
        riskLevel = 'high';
        requiresManualReview = true;
        recommendations.push('Requires manual admin approval');
        recommendations.push('Verify user identity and transaction details');
        recommendations.push('Consider additional compliance checks');
      }
      
      const riskAssessment: RiskAssessment = {
        transactionId: data.transactionId,
        riskScore: Math.round(totalScore),
        riskLevel,
        factors: {
          userHistory: Math.round(userHistoryScore),
          transactionAmount: Math.round(amountScore),
          locationRisk: Math.round(locationScore),
          paymentMethodRisk: Math.round(paymentMethodScore),
          velocityRisk: Math.round(velocityScore)
        },
        recommendations,
        requiresManualReview,
        createdAt: new Date().toISOString()
      };
      
      return riskAssessment;
    } catch (error) {
      console.error('Error assessing transaction risk:', error);
      // Return low risk as fallback
      return {
        transactionId: data.transactionId,
        riskScore: 10,
        riskLevel: 'low',
        factors: {
          userHistory: 5,
          transactionAmount: 2,
          locationRisk: 1,
          paymentMethodRisk: 1,
          velocityRisk: 1
        },
        recommendations: ['Risk assessment failed, defaulting to low risk'],
        requiresManualReview: false,
        createdAt: new Date().toISOString()
      };
    }
  };
  
  const createComplianceRecord = async (
    transactionId: string,
    buyerId: string,
    sellerId: string
  ): Promise<void> => {
    try {
      const complianceRecord: ComplianceRecord = {
        id: `compliance_${Date.now()}`,
        transactionId,
        kycStatus: 'pending',
        amlStatus: 'under_review',
        sanctionsCheck: 'clear',
        documents: [],
        notes: 'High-risk transaction flagged for compliance review',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      setComplianceRecords(prev => [...prev, complianceRecord]);
    } catch (error) {
      console.error('Error creating compliance record:', error);
    }
  };
  
  const adminApproveEscrow = async (
    escrowId: string,
    adminId: string,
    adminRole: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      setIsLoading(true);
      setError(null);
      
      const escrowTransaction = escrowTransactions.find(et => et.id === escrowId);
      if (!escrowTransaction) {
        throw new Error('Escrow transaction not found');
      }
      
      if (!escrowTransaction.releaseConditions.requiresAdminApproval) {
        throw new Error('This transaction does not require admin approval');
      }
      
      // Add audit log entry
      const auditEntry: AuditLogEntry = {
        id: `audit_${Date.now()}`,
        timestamp: new Date().toISOString(),
        action: 'admin_approved_escrow',
        performedBy: adminId,
        performedByRole: adminRole,
        details: {
          escrowId,
          previousStatus: escrowTransaction.status,
          riskScore: escrowTransaction.riskScore
        }
      };
      
      // Update escrow transaction
      const updatedEscrowTransactions = escrowTransactions.map(et =>
        et.id === escrowId
          ? {
              ...et,
              confirmations: {
                ...et.confirmations,
                adminApproved: true,
                adminApprovedAt: new Date().toISOString(),
                adminApprovedBy: adminId
              },
              status: 'held' as const,
              auditLog: [...et.auditLog, auditEntry],
              updatedAt: new Date().toISOString()
            }
          : et
      );
      setEscrowTransactions(updatedEscrowTransactions);
      
      // Update main transaction status
      await updateTransactionStatus(escrowTransaction.transactionId, 'held_in_escrow');
      
      return { success: true };
    } catch (error) {
      console.error('Error approving escrow:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to approve escrow';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };
  
  const adminRejectEscrow = async (
    escrowId: string,
    adminId: string,
    adminRole: string,
    reason: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      setIsLoading(true);
      setError(null);
      
      const escrowTransaction = escrowTransactions.find(et => et.id === escrowId);
      if (!escrowTransaction) {
        throw new Error('Escrow transaction not found');
      }
      
      // Add audit log entry
      const auditEntry: AuditLogEntry = {
        id: `audit_${Date.now()}`,
        timestamp: new Date().toISOString(),
        action: 'admin_rejected_escrow',
        performedBy: adminId,
        performedByRole: adminRole,
        details: {
          escrowId,
          reason,
          previousStatus: escrowTransaction.status,
          riskScore: escrowTransaction.riskScore
        }
      };
      
      // Update escrow transaction
      const updatedEscrowTransactions = escrowTransactions.map(et =>
        et.id === escrowId
          ? {
              ...et,
              status: 'flagged' as const,
              flaggedReason: reason,
              auditLog: [...et.auditLog, auditEntry],
              updatedAt: new Date().toISOString()
            }
          : et
      );
      setEscrowTransactions(updatedEscrowTransactions);
      
      // Automatically refund the transaction
      await refundEscrowTransaction(escrowId, `Admin rejection: ${reason}`);
      
      return { success: true };
    } catch (error) {
      console.error('Error rejecting escrow:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to reject escrow';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };
  
  const getEscrowTransactionsRequiringApproval = (): EscrowTransaction[] => {
    return escrowTransactions.filter(et => 
      et.status === 'pending_admin_approval' && 
      et.releaseConditions.requiresAdminApproval &&
      !et.confirmations.adminApproved
    );
  };
  
  const getFlaggedTransactions = (): EscrowTransaction[] => {
    return escrowTransactions.filter(et => et.status === 'flagged');
  };
  
  const getHighRiskTransactions = (): EscrowTransaction[] => {
    return escrowTransactions.filter(et => 
      et.releaseConditions.riskLevel === 'high' || 
      (et.riskScore && et.riskScore > 70)
    );
  };
  
  const getTransactionStats = () => {
    const totalTransactions = transactions.length;
    const completedTransactions = transactions.filter(t => t.status === 'completed');
    const totalVolume = completedTransactions.reduce((sum, t) => sum + t.amount, 0);
    const totalCommission = completedTransactions.reduce((sum, t) => sum + t.commission, 0);
    const averageTransaction = totalVolume / completedTransactions.length || 0;

    return {
      totalTransactions,
      completedTransactions: completedTransactions.length,
      totalVolume,
      totalCommission,
      averageTransaction,
      pendingTransactions: transactions.filter(t => t.status === 'pending').length,
      disputedTransactions: transactions.filter(t => t.status === 'disputed').length,
      escrowTransactions: escrowTransactions.length,
      pendingApproval: getEscrowTransactionsRequiringApproval().length,
      flaggedTransactions: getFlaggedTransactions().length,
      highRiskTransactions: getHighRiskTransactions().length
    };
  };

  return {
    // Legacy payment system
    payments,
    subscriptions,
    premiumListings,
    verificationBadges,
    isLoading,
    createPaymentIntent,
    processPayment,
    getUserPayments,
    getUserSubscription,
    getUserVerificationBadge,
    isListingPremium,
    getPremiumListingEndDate,
    cancelSubscription,
    refundPayment,
    getPreferredProvider,
    getCurrency,
    
    // Enhanced payment system
    transactions,
    wallet,
    paymentMethods,
    escrowTransactions,
    disputes,
    currencyRates,
    selectedCurrency,
    error,
    
    // Enhanced methods
    createTransaction,
    updateTransactionStatus,
    processEnhancedPayment,
    processEscrowPayment,
    confirmTransaction,
    refundEscrowTransaction,
    getEscrowTransactionByTransactionId,
    getUserEscrowTransactions,
    updateWalletBalance,
    addPaymentMethod,
    removePaymentMethod,
    setDefaultPaymentMethod,
    createDispute,
    convertCurrency,
    formatCurrency,
    updateSelectedCurrency,
    getTransactionStats,
    
    // Risk Assessment and Compliance
    riskAssessments,
    complianceRecords,
    assessTransactionRisk,
    createComplianceRecord,
    
    // Admin Functions
    adminApproveEscrow,
    adminRejectEscrow,
    getEscrowTransactionsRequiringApproval,
    getFlaggedTransactions,
    getHighRiskTransactions,
    
    // Config
    paymentConfig: PAYMENT_CONFIG,
    
    // Utilities
    clearError: () => setError(null)
  };
});