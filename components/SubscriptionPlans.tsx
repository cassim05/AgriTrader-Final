import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { Check, Star, Crown, Zap } from 'lucide-react-native';
import { Colors } from '@/constants/colors';
import { SUBSCRIPTION_PLANS } from '@/constants/payment';
import { useAuth } from '@/hooks/auth-store';
import { usePayment } from '@/hooks/payment-store';
import { Button } from './Button';
import { PaymentModal } from './PaymentModal';

interface SubscriptionPlansProps {
  onClose?: () => void;
}

export function SubscriptionPlans({ onClose }: SubscriptionPlansProps) {
  const { user } = useAuth();
  const { getUserSubscription } = usePayment();
  const [selectedPlan, setSelectedPlan] = useState<'premium' | 'pro'>('premium');
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [showPaymentModal, setShowPaymentModal] = useState<boolean>(false);

  const currentSubscription = user ? getUserSubscription(user.id) : null;

  const handleSubscribe = () => {
    setShowPaymentModal(true);
  };

  const getPaymentMetadata = () => ({
    subscriptionPlan: `${selectedPlan}_${billingCycle}`,
    duration: billingCycle === 'yearly' ? 365 : 30,
  });

  const getSubscriptionPrice = (plan: 'premium' | 'pro', cycle: 'monthly' | 'yearly') => {
    const planData = SUBSCRIPTION_PLANS[plan];
    return cycle === 'yearly' ? planData.yearlyPrice : planData.monthlyPrice;
  };

  const renderPlanCard = (planKey: 'premium' | 'pro') => {
    const plan = SUBSCRIPTION_PLANS[planKey];
    const isSelected = selectedPlan === planKey;
    const monthlyPrice = getSubscriptionPrice(planKey, 'monthly');
    const yearlyPrice = getSubscriptionPrice(planKey, 'yearly');
    const currentPrice = billingCycle === 'yearly' ? yearlyPrice : monthlyPrice;
    const isCurrentPlan = currentSubscription?.plan === planKey;

    return (
      <TouchableOpacity
        key={planKey}
        style={[
          styles.planCard,
          isSelected && styles.selectedPlan,
          isCurrentPlan && styles.currentPlan,
        ]}
        onPress={() => setSelectedPlan(planKey)}
        disabled={isCurrentPlan}
        testID={`plan-${planKey}`}
      >
        <View style={styles.planHeader}>
          <View style={styles.planIcon}>
            {planKey === 'premium' ? (
              <Star size={24} color={Colors.accent} />
            ) : (
              <Crown size={24} color={Colors.primary} />
            )}
          </View>
          <View style={styles.planInfo}>
            <Text style={styles.planName}>{plan.name}</Text>
            <Text style={styles.planPrice}>
              ${currentPrice.toFixed(2)}/{billingCycle === 'yearly' ? 'year' : 'month'}
            </Text>
            {billingCycle === 'yearly' && (
              <Text style={styles.savings}>
                Save ${((monthlyPrice * 12) - yearlyPrice).toFixed(2)}/year
              </Text>
            )}
          </View>
          {isCurrentPlan && (
            <View style={styles.currentBadge}>
              <Text style={styles.currentBadgeText}>Current</Text>
            </View>
          )}
        </View>

        <View style={styles.featuresContainer}>
          {plan.features.map((feature, index) => (
            <View key={index} style={styles.feature}>
              <Check size={16} color={Colors.success} />
              <Text style={styles.featureText}>{feature}</Text>
            </View>
          ))}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Choose Your Plan</Text>
        <Text style={styles.subtitle}>
          Upgrade to unlock premium features and grow your business
        </Text>
      </View>

      {/* Billing Cycle Toggle */}
      <View style={styles.billingToggle}>
        <TouchableOpacity
          style={[
            styles.billingOption,
            billingCycle === 'monthly' && styles.activeBillingOption,
          ]}
          onPress={() => setBillingCycle('monthly')}
          testID="billing-monthly"
        >
          <Text
            style={[
              styles.billingText,
              billingCycle === 'monthly' && styles.activeBillingText,
            ]}
          >
            Monthly
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.billingOption,
            billingCycle === 'yearly' && styles.activeBillingOption,
          ]}
          onPress={() => setBillingCycle('yearly')}
          testID="billing-yearly"
        >
          <Text
            style={[
              styles.billingText,
              billingCycle === 'yearly' && styles.activeBillingText,
            ]}
          >
            Yearly
          </Text>
          <View style={styles.savingsBadge}>
            <Text style={styles.savingsBadgeText}>Save 20%</Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Basic Plan (Free) */}
      <View style={styles.basicPlan}>
        <View style={styles.planHeader}>
          <View style={styles.planIcon}>
            <Zap size={24} color={Colors.textLight} />
          </View>
          <View style={styles.planInfo}>
            <Text style={styles.planName}>Basic</Text>
            <Text style={styles.planPrice}>Free</Text>
          </View>
          {currentSubscription?.plan === 'basic' && (
            <View style={styles.currentBadge}>
              <Text style={styles.currentBadgeText}>Current</Text>
            </View>
          )}
        </View>
        <View style={styles.featuresContainer}>
          {SUBSCRIPTION_PLANS.basic.features.map((feature, index) => (
            <View key={index} style={styles.feature}>
              <Check size={16} color={Colors.textLight} />
              <Text style={[styles.featureText, { color: Colors.textLight }]}>
                {feature}
              </Text>
            </View>
          ))}
        </View>
      </View>

      {/* Premium and Pro Plans */}
      <View style={styles.plansContainer}>
        {renderPlanCard('premium')}
        {renderPlanCard('pro')}
      </View>

      {/* Subscribe Button */}
      {(!currentSubscription || currentSubscription.plan === 'basic') && (
        <View style={styles.subscribeSection}>
          <Button
            title={`Subscribe to ${SUBSCRIPTION_PLANS[selectedPlan].name}`}
            onPress={handleSubscribe}
            style={styles.subscribeButton}
            testID="subscribe-button"
          />
          <Text style={styles.disclaimer}>
            Cancel anytime. No hidden fees. 30-day money-back guarantee.
          </Text>
        </View>
      )}

      {/* Current Subscription Info */}
      {currentSubscription && currentSubscription.plan !== 'basic' && (
        <View style={styles.currentSubscriptionInfo}>
          <Text style={styles.currentSubscriptionTitle}>Current Subscription</Text>
          <Text style={styles.currentSubscriptionDetails}>
            {SUBSCRIPTION_PLANS[currentSubscription.plan].name} Plan
          </Text>
          <Text style={styles.currentSubscriptionDetails}>
            {currentSubscription.status === 'active' ? 'Active' : 'Inactive'} until{' '}
            {new Date(currentSubscription.endDate).toLocaleDateString()}
          </Text>
        </View>
      )}

      <PaymentModal
        visible={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        paymentType="subscription"
        amount={getSubscriptionPrice(selectedPlan, billingCycle)}
        description={`${SUBSCRIPTION_PLANS[selectedPlan].name} subscription (${billingCycle})`}
        metadata={getPaymentMetadata()}
        onSuccess={() => {
          setShowPaymentModal(false);
          onClose?.();
        }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    padding: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.textLight,
    textAlign: 'center',
    lineHeight: 22,
  },
  billingToggle: {
    flexDirection: 'row',
    margin: 20,
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 4,
  },
  billingOption: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    position: 'relative',
  },
  activeBillingOption: {
    backgroundColor: Colors.primary,
  },
  billingText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.textLight,
  },
  activeBillingText: {
    color: Colors.white,
  },
  savingsBadge: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: Colors.accent,
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  savingsBadgeText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: Colors.white,
  },
  basicPlan: {
    backgroundColor: Colors.white,
    marginHorizontal: 20,
    marginBottom: 16,
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.divider,
  },
  plansContainer: {
    paddingHorizontal: 20,
    gap: 16,
  },
  planCard: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 20,
    borderWidth: 2,
    borderColor: Colors.divider,
  },
  selectedPlan: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight,
  },
  currentPlan: {
    borderColor: Colors.success,
    backgroundColor: '#E8F5E8',
  },
  planHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  planIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  planInfo: {
    flex: 1,
  },
  planName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 4,
  },
  planPrice: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.primary,
  },
  savings: {
    fontSize: 12,
    color: Colors.success,
    fontWeight: '500',
  },
  currentBadge: {
    backgroundColor: Colors.success,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  currentBadgeText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: Colors.white,
  },
  featuresContainer: {
    gap: 8,
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  featureText: {
    fontSize: 14,
    color: Colors.text,
    flex: 1,
  },
  subscribeSection: {
    padding: 20,
    alignItems: 'center',
  },
  subscribeButton: {
    width: '100%',
    marginBottom: 12,
  },
  disclaimer: {
    fontSize: 12,
    color: Colors.textLight,
    textAlign: 'center',
    lineHeight: 16,
  },
  currentSubscriptionInfo: {
    backgroundColor: Colors.white,
    margin: 20,
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.success,
  },
  currentSubscriptionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 8,
  },
  currentSubscriptionDetails: {
    fontSize: 14,
    color: Colors.textLight,
    marginBottom: 4,
  },
});