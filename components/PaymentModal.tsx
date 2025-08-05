import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
  Platform,
} from 'react-native';
import { X, CreditCard, DollarSign, Shield, Star, ShoppingCart } from 'lucide-react-native';
import { Colors } from '@/constants/colors';
import { PAYMENT_CONFIG, SUBSCRIPTION_PLANS, VERIFICATION_TYPES, PRICING } from '@/constants/payment';
import { usePayment } from '@/hooks/payment-store';
import { useAuth } from '@/hooks/auth-store';
import { Payment, PaymentIntent, Listing } from '@/types';
import { Button } from './Button';

interface PaymentModalProps {
  visible: boolean;
  onClose: () => void;
  paymentType: Payment['type'];
  amount?: number;
  description?: string;
  metadata?: Payment['metadata'];
  listing?: Listing;
  onSuccess?: (transactionId?: string) => void;
}

export function PaymentModal({
  visible,
  onClose,
  paymentType,
  amount,
  description,
  metadata,
  listing,
  onSuccess,
}: PaymentModalProps) {
  const { user } = useAuth();
  const paymentHook = usePayment();
  
  const [paymentIntent, setPaymentIntent] = useState<PaymentIntent | null>(null);
  const [selectedProvider, setSelectedProvider] = useState<string>('stripe');
  const [cardNumber, setCardNumber] = useState<string>('');
  const [expiryDate, setExpiryDate] = useState<string>('');
  const [cvv, setCvv] = useState<string>('');
  const [cardholderName, setCardholderName] = useState<string>('');
  const [customAmount, setCustomAmount] = useState<string>('');
  const [step, setStep] = useState<'details' | 'payment' | 'success'>('details');

  const getDefaultAmount = useCallback((): number => {
    switch (paymentType) {
      case 'premium':
        return metadata?.duration === 7 
          ? PRICING.PREMIUM_LISTING_7_DAYS
          : PRICING.PREMIUM_LISTING_30_DAYS;
      case 'verification':
        return PRICING.VERIFICATION_BADGE;
      case 'subscription':
        return metadata?.subscriptionPlan?.includes('yearly')
          ? SUBSCRIPTION_PLANS.premium.yearlyPrice
          : SUBSCRIPTION_PLANS.premium.monthlyPrice;
      case 'donation':
        return PRICING.MINIMUM_DONATION;
      case 'listing_purchase':
        return amount || 0;
      default:
        return 0;
    }
  }, [paymentType, metadata, amount]);

  const getDefaultDescription = useCallback((): string => {
    switch (paymentType) {
      case 'premium':
        return `Premium listing promotion for ${metadata?.duration || 30} days`;
      case 'verification':
        return 'Verification badge purchase';
      case 'subscription':
        return `${metadata?.subscriptionPlan || 'Premium'} subscription`;
      case 'donation':
        return 'Donation to support animal welfare';
      case 'listing_purchase':
        return description || 'Listing purchase';
      default:
        return 'Payment';
    }
  }, [paymentType, metadata, description]);

  const initializePayment = useCallback(async () => {
    if (!user || !paymentHook) return;

    try {
      const finalAmount = paymentType === 'donation' && customAmount 
        ? parseFloat(customAmount) 
        : amount || getDefaultAmount();
      
      const finalDescription = description || getDefaultDescription();
      
      const intent = await paymentHook.createPaymentIntent(
        paymentType,
        finalAmount,
        finalDescription,
        metadata,
        user.location
      );
      
      setPaymentIntent(intent);
      setSelectedProvider(paymentHook.getPreferredProvider(user.location));
    } catch (error) {
      console.error('Failed to initialize payment:', error);
      Alert.alert('Error', 'Failed to initialize payment. Please try again.');
    }
  }, [user, paymentHook, paymentType, amount, description, metadata, customAmount, getDefaultAmount, getDefaultDescription]);

  useEffect(() => {
    if (visible && user && paymentHook) {
      initializePayment();
    }
  }, [visible, user, paymentHook, initializePayment]);
  
  // Check if payment hook is properly initialized
  if (!paymentHook) {
    console.error('Payment hook not initialized');
    return (
      <Modal
        visible={visible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={onClose}
      >
        <View style={styles.container}>
          <View style={styles.centered}>
            <Text>Payment system not available</Text>
            <Button title="Close" onPress={onClose} />
          </View>
        </View>
      </Modal>
    );
  }
  
  const { processPayment, processEscrowPayment, isLoading } = paymentHook;



  const handlePayment = async () => {
    if (!paymentIntent || !user) return;

    // Validate card details (basic validation for demo)
    if (!cardNumber || !expiryDate || !cvv || !cardholderName) {
      Alert.alert('Error', 'Please fill in all card details.');
      return;
    }

    if (paymentType === 'donation' && customAmount) {
      const donationAmount = parseFloat(customAmount);
      if (donationAmount < PRICING.MINIMUM_DONATION) {
        Alert.alert('Error', `Minimum donation amount is ${PRICING.MINIMUM_DONATION}`);
        return;
      }
      paymentIntent.amount = donationAmount;
    }

    // Use escrow payment for listing purchases
    if (paymentType === 'listing_purchase' && metadata?.sellerId) {
      const result = await processEscrowPayment(
        paymentIntent.amount,
        'card', // payment method
        metadata.listingId || '',
        metadata.sellerId,
        user.id,
        metadata.offerId
      );
      
      if (result.success) {
        setStep('success');
        setTimeout(() => {
          onSuccess?.(result.transactionId);
          onClose();
          resetForm();
        }, 2000);
      } else {
        Alert.alert('Payment Failed', result.error || 'Failed to process payment');
      }
    } else {
      // Use regular payment for other types
      const transactionId = await processPayment(paymentIntent, user.id, 'card_mock');
      
      if (transactionId) {
        setStep('success');
        setTimeout(() => {
          onSuccess?.(transactionId);
          onClose();
          resetForm();
        }, 2000);
      }
    }
  };

  const resetForm = () => {
    setStep('details');
    setCardNumber('');
    setExpiryDate('');
    setCvv('');
    setCardholderName('');
    setCustomAmount('');
    setPaymentIntent(null);
  };

  const formatCardNumber = (text: string) => {
    const cleaned = text.replace(/\s/g, '');
    const match = cleaned.match(/.{1,4}/g);
    return match ? match.join(' ') : cleaned;
  };

  const formatExpiryDate = (text: string) => {
    const cleaned = text.replace(/\D/g, '');
    if (cleaned.length >= 2) {
      return cleaned.substring(0, 2) + '/' + cleaned.substring(2, 4);
    }
    return cleaned;
  };

  const renderPaymentDetails = () => (
    <ScrollView style={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title}>Payment Details</Text>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <X size={24} color={Colors.text} />
        </TouchableOpacity>
      </View>

      <View style={styles.paymentInfo}>
        <View style={styles.iconContainer}>
          {paymentType === 'premium' && <Star size={32} color={Colors.accent} />}
          {paymentType === 'verification' && <Shield size={32} color={Colors.primary} />}
          {paymentType === 'subscription' && <CreditCard size={32} color={Colors.info} />}
          {paymentType === 'donation' && <DollarSign size={32} color={Colors.success} />}
        {paymentType === 'listing_purchase' && <ShoppingCart size={32} color={Colors.primary} />}
        </View>
        
        <Text style={styles.paymentTitle}>{paymentIntent?.description}</Text>
        
        {paymentType === 'donation' ? (
          <View style={styles.donationInput}>
            <Text style={styles.label}>Donation Amount</Text>
            <TextInput
              style={styles.amountInput}
              value={customAmount}
              onChangeText={setCustomAmount}
              placeholder={`Minimum ${PRICING.MINIMUM_DONATION}`}
              keyboardType="numeric"
              testID="donation-amount-input"
            />
          </View>
        ) : (
          <Text style={styles.amount}>
            ${paymentIntent?.amount.toFixed(2)} {paymentIntent?.currency.toUpperCase()}
          </Text>
        )}
      </View>

      <View style={styles.providerSection}>
        <Text style={styles.sectionTitle}>Payment Method</Text>
        <View style={styles.providerOptions}>
          {Object.entries(PAYMENT_CONFIG.providers).map(([key, provider]) => (
            <TouchableOpacity
              key={key}
              style={[
                styles.providerOption,
                selectedProvider === key.toLowerCase() && styles.selectedProvider
              ]}
              onPress={() => setSelectedProvider(key.toLowerCase())}
              testID={`provider-${key.toLowerCase()}`}
            >
              <Text style={styles.providerName}>{key.charAt(0).toUpperCase() + key.slice(1)}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <Button
        title="Continue to Payment"
        onPress={() => setStep('payment')}
        style={styles.continueButton}
        testID="continue-payment-button"
      />
    </ScrollView>
  );

  const renderPaymentForm = () => (
    <ScrollView style={styles.content}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => setStep('details')} style={styles.backButton}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Card Details</Text>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <X size={24} color={Colors.text} />
        </TouchableOpacity>
      </View>

      <View style={styles.form}>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Cardholder Name</Text>
          <TextInput
            style={styles.input}
            value={cardholderName}
            onChangeText={setCardholderName}
            placeholder="John Doe"
            testID="cardholder-name-input"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Card Number</Text>
          <TextInput
            style={styles.input}
            value={cardNumber}
            onChangeText={(text) => setCardNumber(formatCardNumber(text))}
            placeholder="1234 5678 9012 3456"
            keyboardType="numeric"
            maxLength={19}
            testID="card-number-input"
          />
        </View>

        <View style={styles.row}>
          <View style={[styles.inputGroup, styles.halfWidth]}>
            <Text style={styles.label}>Expiry Date</Text>
            <TextInput
              style={styles.input}
              value={expiryDate}
              onChangeText={(text) => setExpiryDate(formatExpiryDate(text))}
              placeholder="MM/YY"
              keyboardType="numeric"
              maxLength={5}
              testID="expiry-date-input"
            />
          </View>

          <View style={[styles.inputGroup, styles.halfWidth]}>
            <Text style={styles.label}>CVV</Text>
            <TextInput
              style={styles.input}
              value={cvv}
              onChangeText={setCvv}
              placeholder="123"
              keyboardType="numeric"
              maxLength={4}
              secureTextEntry
              testID="cvv-input"
            />
          </View>
        </View>

        <View style={styles.summary}>
          <Text style={styles.summaryText}>
            Total: ${paymentIntent?.amount.toFixed(2)} {paymentIntent?.currency.toUpperCase()}
          </Text>
        </View>

        <Button
          title={`Pay $${paymentIntent?.amount.toFixed(2)}`}
          onPress={handlePayment}
          loading={isLoading}
          style={styles.payButton}
          testID="pay-button"
        />
      </View>
    </ScrollView>
  );

  const renderSuccess = () => (
    <View style={styles.successContainer}>
      <View style={styles.successIcon}>
        <Text style={styles.successEmoji}>✅</Text>
      </View>
      <Text style={styles.successTitle}>Payment Successful!</Text>
      <Text style={styles.successMessage}>
        {paymentType === 'listing_purchase' 
          ? 'Your payment has been secured in escrow. Both parties must confirm completion to release funds.'
          : 'Your payment has been processed successfully.'
        }
      </Text>
    </View>
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        {step === 'details' && renderPaymentDetails()}
        {step === 'payment' && renderPaymentForm()}
        {step === 'success' && renderSuccess()}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text,
  },
  closeButton: {
    padding: 4,
  },
  backButton: {
    padding: 4,
  },
  backText: {
    color: Colors.primary,
    fontSize: 16,
  },
  paymentInfo: {
    alignItems: 'center',
    padding: 30,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  paymentTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    textAlign: 'center',
    marginBottom: 10,
  },
  amount: {
    fontSize: 32,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  donationInput: {
    width: '100%',
    marginTop: 20,
  },
  amountInput: {
    borderWidth: 1,
    borderColor: Colors.divider,
    borderRadius: 8,
    padding: 15,
    fontSize: 18,
    textAlign: 'center',
    fontWeight: 'bold',
  },
  providerSection: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 15,
  },
  providerOptions: {
    flexDirection: 'row',
    gap: 10,
  },
  providerOption: {
    flex: 1,
    padding: 15,
    borderWidth: 1,
    borderColor: Colors.divider,
    borderRadius: 8,
    alignItems: 'center',
  },
  selectedProvider: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight,
  },
  providerName: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.text,
  },
  continueButton: {
    margin: 20,
  },
  form: {
    padding: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.text,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.divider,
    borderRadius: 8,
    padding: 15,
    fontSize: 16,
    backgroundColor: Colors.white,
  },
  row: {
    flexDirection: 'row',
    gap: 15,
  },
  halfWidth: {
    flex: 1,
  },
  summary: {
    backgroundColor: Colors.background,
    padding: 20,
    borderRadius: 8,
    marginBottom: 20,
  },
  summaryText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
    textAlign: 'center',
  },
  payButton: {
    backgroundColor: Colors.success,
  },
  successContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  successIcon: {
    marginBottom: 30,
  },
  successEmoji: {
    fontSize: 80,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.success,
    marginBottom: 15,
  },
  successMessage: {
    fontSize: 16,
    color: Colors.textLight,
    textAlign: 'center',
    lineHeight: 24,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
});