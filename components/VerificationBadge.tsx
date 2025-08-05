import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { Shield, Check, Clock, X } from 'lucide-react-native';
import { Colors } from '@/constants/colors';
import { VERIFICATION_TYPES } from '@/constants/payment';
import { useAuth } from '@/hooks/auth-store';
import { usePayment } from '@/hooks/payment-store';
import { Button } from './Button';
import { PaymentModal } from './PaymentModal';

interface VerificationBadgeProps {
  onClose?: () => void;
}

export function VerificationBadge({ onClose }: VerificationBadgeProps) {
  const { user } = useAuth();
  const { getUserVerificationBadge } = usePayment();
  const [selectedType, setSelectedType] = useState<'breeder' | 'shelter' | 'rescue'>('breeder');
  const [showPaymentModal, setShowPaymentModal] = useState<boolean>(false);

  const currentBadge = user ? getUserVerificationBadge(user.id) : null;

  const handlePurchase = () => {
    if (currentBadge) {
      Alert.alert('Already Verified', 'You already have a verification badge.');
      return;
    }
    setShowPaymentModal(true);
  };

  const getPaymentMetadata = () => ({
    verificationType: selectedType,
  });

  const renderBadgeOption = (type: 'breeder' | 'shelter' | 'rescue') => {
    const badgeInfo = VERIFICATION_TYPES[type];
    const isSelected = selectedType === type;
    const isCurrentBadge = currentBadge?.type === type;

    return (
      <TouchableOpacity
        key={type}
        style={[
          styles.badgeOption,
          isSelected && styles.selectedBadge,
          isCurrentBadge && styles.currentBadge,
        ]}
        onPress={() => setSelectedType(type)}
        disabled={isCurrentBadge}
        testID={`badge-${type}`}
      >
        <View style={styles.badgeHeader}>
          <View style={[styles.badgeIcon, { backgroundColor: badgeInfo.color + '20' }]}>
            <Text style={styles.badgeEmoji}>{badgeInfo.badge}</Text>
          </View>
          <View style={styles.badgeInfo}>
            <Text style={styles.badgeName}>{badgeInfo.name}</Text>
            <Text style={styles.badgeDescription}>{badgeInfo.description}</Text>
            <Text style={styles.badgePrice}>${badgeInfo.price}</Text>
          </View>
          {isCurrentBadge && (
            <View style={styles.verifiedBadge}>
              <Check size={16} color={Colors.white} />
            </View>
          )}
        </View>

        <View style={styles.badgeFeatures}>
          <View style={styles.feature}>
            <Check size={14} color={Colors.success} />
            <Text style={styles.featureText}>Verified badge on all listings</Text>
          </View>
          <View style={styles.feature}>
            <Check size={14} color={Colors.success} />
            <Text style={styles.featureText}>Increased buyer trust</Text>
          </View>
          <View style={styles.feature}>
            <Check size={14} color={Colors.success} />
            <Text style={styles.featureText}>Priority in search results</Text>
          </View>
          <View style={styles.feature}>
            <Check size={14} color={Colors.success} />
            <Text style={styles.featureText}>Access to verified seller tools</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderVerificationStatus = () => {
    if (!currentBadge) return null;

    const statusColor = currentBadge.status === 'verified' ? Colors.success : 
                       currentBadge.status === 'pending' ? Colors.warning : Colors.error;
    const statusIcon = currentBadge.status === 'verified' ? Check : 
                      currentBadge.status === 'pending' ? Clock : X;

    return (
      <View style={[styles.statusContainer, { borderColor: statusColor }]}>
        <View style={styles.statusHeader}>
          <View style={[styles.statusIcon, { backgroundColor: statusColor }]}>
            {React.createElement(statusIcon, { size: 20, color: Colors.white })}
          </View>
          <View style={styles.statusInfo}>
            <Text style={styles.statusTitle}>
              {VERIFICATION_TYPES[currentBadge.type].name}
            </Text>
            <Text style={[styles.statusText, { color: statusColor }]}>
              {currentBadge.status === 'verified' && 'Verified'}
              {currentBadge.status === 'pending' && 'Verification Pending'}
              {currentBadge.status === 'rejected' && 'Verification Rejected'}
            </Text>
          </View>
        </View>

        {currentBadge.status === 'verified' && currentBadge.verifiedAt && (
          <Text style={styles.verifiedDate}>
            Verified on {new Date(currentBadge.verifiedAt).toLocaleDateString()}
          </Text>
        )}

        {currentBadge.status === 'pending' && (
          <Text style={styles.pendingMessage}>
            Your verification is being reviewed. This typically takes 2-3 business days.
          </Text>
        )}

        {currentBadge.status === 'rejected' && (
          <Text style={styles.rejectedMessage}>
            Your verification was rejected. Please contact support for more information.
          </Text>
        )}
      </View>
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Shield size={32} color={Colors.primary} />
        <Text style={styles.title}>Get Verified</Text>
        <Text style={styles.subtitle}>
          Build trust with buyers by getting your account verified
        </Text>
      </View>

      {renderVerificationStatus()}

      <View style={styles.badgeOptions}>
        <Text style={styles.sectionTitle}>Choose Your Verification Type</Text>
        {renderBadgeOption('breeder')}
        {renderBadgeOption('shelter')}
        {renderBadgeOption('rescue')}
      </View>

      {!currentBadge && (
        <View style={styles.purchaseSection}>
          <View style={styles.benefitsContainer}>
            <Text style={styles.benefitsTitle}>Why Get Verified?</Text>
            <View style={styles.benefit}>
              <Check size={16} color={Colors.success} />
              <Text style={styles.benefitText}>
                Increase buyer confidence and trust
              </Text>
            </View>
            <View style={styles.benefit}>
              <Check size={16} color={Colors.success} />
              <Text style={styles.benefitText}>
                Stand out from other sellers
              </Text>
            </View>
            <View style={styles.benefit}>
              <Check size={16} color={Colors.success} />
              <Text style={styles.benefitText}>
                Get priority placement in search results
              </Text>
            </View>
            <View style={styles.benefit}>
              <Check size={16} color={Colors.success} />
              <Text style={styles.benefitText}>
                Access to advanced seller features
              </Text>
            </View>
          </View>

          <Button
            title={`Get ${VERIFICATION_TYPES[selectedType].name} - $${VERIFICATION_TYPES[selectedType].price}`}
            onPress={handlePurchase}
            style={styles.purchaseButton}
            testID="purchase-verification-button"
          />

          <Text style={styles.disclaimer}>
            One-time payment. Verification is valid for one year and includes manual review of your credentials.
          </Text>
        </View>
      )}

      <PaymentModal
        visible={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        paymentType="verification"
        amount={VERIFICATION_TYPES[selectedType].price}
        description={`${VERIFICATION_TYPES[selectedType].name} verification`}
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
    alignItems: 'center',
    padding: 30,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.text,
    marginTop: 16,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.textLight,
    textAlign: 'center',
    lineHeight: 22,
  },
  statusContainer: {
    backgroundColor: Colors.white,
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 12,
    padding: 20,
    borderWidth: 2,
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  statusIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  statusInfo: {
    flex: 1,
  },
  statusTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 4,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
  },
  verifiedDate: {
    fontSize: 12,
    color: Colors.textLight,
    fontStyle: 'italic',
  },
  pendingMessage: {
    fontSize: 14,
    color: Colors.warning,
    lineHeight: 20,
  },
  rejectedMessage: {
    fontSize: 14,
    color: Colors.error,
    lineHeight: 20,
  },
  badgeOptions: {
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 16,
  },
  badgeOption: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: Colors.divider,
  },
  selectedBadge: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight,
  },
  currentBadge: {
    borderColor: Colors.success,
    backgroundColor: '#E8F5E8',
  },
  badgeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  badgeIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  badgeEmoji: {
    fontSize: 24,
  },
  badgeInfo: {
    flex: 1,
  },
  badgeName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 4,
  },
  badgeDescription: {
    fontSize: 14,
    color: Colors.textLight,
    marginBottom: 8,
    lineHeight: 18,
  },
  badgePrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  verifiedBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeFeatures: {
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
  purchaseSection: {
    padding: 20,
  },
  benefitsContainer: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
  },
  benefitsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 16,
  },
  benefit: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  benefitText: {
    fontSize: 14,
    color: Colors.text,
    flex: 1,
    lineHeight: 18,
  },
  purchaseButton: {
    marginBottom: 12,
  },
  disclaimer: {
    fontSize: 12,
    color: Colors.textLight,
    textAlign: 'center',
    lineHeight: 16,
  },
});