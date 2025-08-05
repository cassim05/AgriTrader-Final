import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Modal,
  TouchableOpacity,
  ScrollView,
  Alert,
  TextInput
} from 'react-native';
import { 
  X, 
  Clock, 
  DollarSign, 
  MessageSquare, 
  Check, 
  XCircle,
  ArrowRightLeft
} from 'lucide-react-native';
import { Colors } from '@/constants/colors';
import { Button } from './Button';
import { Offer, Listing } from '@/types';

interface OffersModalProps {
  visible: boolean;
  onClose: () => void;
  listing: Listing;
  offers: Offer[];
  onRespondToOffer: (offerId: string, response: 'accepted' | 'rejected', counterAmount?: number, counterMessage?: string) => Promise<boolean>;
  userRole: 'buyer' | 'seller';
  onWithdrawOffer?: (offerId: string) => Promise<boolean>;
}

export function OffersModal({ 
  visible, 
  onClose, 
  listing, 
  offers, 
  onRespondToOffer,
  userRole,
  onWithdrawOffer
}: OffersModalProps) {
  const [selectedOffer, setSelectedOffer] = useState<string | null>(null);
  const [counterAmount, setCounterAmount] = useState<string>('');
  const [counterMessage, setCounterMessage] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const handleClose = () => {
    setSelectedOffer(null);
    setCounterAmount('');
    setCounterMessage('');
    setIsSubmitting(false);
    onClose();
  };

  const handleAcceptOffer = async (offerId: string) => {
    Alert.alert(
      'Accept Offer',
      'Are you sure you want to accept this offer? This will mark the item as sold.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Accept',
          onPress: async () => {
            setIsSubmitting(true);
            const success = await onRespondToOffer(offerId, 'accepted');
            if (success) {
              Alert.alert('Offer Accepted!', 'The buyer will be notified and can proceed with payment.');
              handleClose();
            }
            setIsSubmitting(false);
          }
        }
      ]
    );
  };

  const handleRejectOffer = async (offerId: string) => {
    Alert.alert(
      'Reject Offer',
      'Are you sure you want to reject this offer?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reject',
          style: 'destructive',
          onPress: async () => {
            setIsSubmitting(true);
            const success = await onRespondToOffer(offerId, 'rejected');
            if (success) {
              Alert.alert('Offer Rejected', 'The buyer has been notified.');
            }
            setIsSubmitting(false);
          }
        }
      ]
    );
  };

  const handleCounterOffer = async (offerId: string) => {
    const amount = parseFloat(counterAmount);
    
    if (!amount || amount <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid counter offer amount');
      return;
    }

    if (!counterMessage.trim()) {
      Alert.alert('Message Required', 'Please include a message with your counter offer');
      return;
    }

    setIsSubmitting(true);
    const success = await onRespondToOffer(offerId, 'rejected', amount, counterMessage.trim());
    if (success) {
      Alert.alert('Counter Offer Sent!', 'Your counter offer has been sent to the buyer.');
      setSelectedOffer(null);
      setCounterAmount('');
      setCounterMessage('');
    }
    setIsSubmitting(false);
  };

  const handleWithdrawOffer = async (offerId: string) => {
    if (!onWithdrawOffer) return;

    Alert.alert(
      'Withdraw Offer',
      'Are you sure you want to withdraw this offer?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Withdraw',
          style: 'destructive',
          onPress: async () => {
            setIsSubmitting(true);
            const success = await onWithdrawOffer(offerId);
            if (success) {
              Alert.alert('Offer Withdrawn', 'Your offer has been withdrawn.');
            }
            setIsSubmitting(false);
          }
        }
      ]
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status: Offer['status']) => {
    switch (status) {
      case 'pending': return Colors.warning;
      case 'accepted': return Colors.success;
      case 'rejected': return Colors.error;
      case 'countered': return Colors.info;
      case 'expired': return Colors.textLight;
      default: return Colors.textLight;
    }
  };

  const getStatusIcon = (status: Offer['status']) => {
    switch (status) {
      case 'pending': return <Clock size={16} color={getStatusColor(status)} />;
      case 'accepted': return <Check size={16} color={getStatusColor(status)} />;
      case 'rejected': return <XCircle size={16} color={getStatusColor(status)} />;
      case 'countered': return <ArrowRightLeft size={16} color={getStatusColor(status)} />;
      case 'expired': return <Clock size={16} color={getStatusColor(status)} />;
      default: return null;
    }
  };

  const sortedOffers = offers.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>
            {userRole === 'seller' ? 'Offers Received' : 'Your Offers'}
          </Text>
          <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
            <X size={24} color={Colors.text} />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.listingInfo}>
            <Text style={styles.listingTitle}>{listing.title}</Text>
            <Text style={styles.askingPrice}>
              Asking Price: ${listing.price.toLocaleString()}
            </Text>
          </View>

          {sortedOffers.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>
                {userRole === 'seller' 
                  ? 'No offers received yet' 
                  : 'You haven\'t made any offers yet'
                }
              </Text>
            </View>
          ) : (
            sortedOffers.map((offer) => (
              <View key={offer.id} style={styles.offerCard}>
                <View style={styles.offerHeader}>
                  <View style={styles.offerInfo}>
                    <Text style={styles.buyerName}>
                      {userRole === 'seller' ? offer.buyerName : 'Your Offer'}
                    </Text>
                    <View style={styles.statusContainer}>
                      {getStatusIcon(offer.status)}
                      <Text style={[styles.statusText, { color: getStatusColor(offer.status) }]}>
                        {offer.status.charAt(0).toUpperCase() + offer.status.slice(1)}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.offerDate}>{formatDate(offer.createdAt)}</Text>
                </View>

                <View style={styles.offerAmount}>
                  <DollarSign size={20} color={Colors.primary} />
                  <Text style={styles.amountText}>${offer.amount.toLocaleString()}</Text>
                  <Text style={styles.discountText}>
                    ({((listing.price - offer.amount) / listing.price * 100).toFixed(1)}% off)
                  </Text>
                </View>

                {offer.message && (
                  <View style={styles.messageContainer}>
                    <MessageSquare size={16} color={Colors.textLight} />
                    <Text style={styles.messageText}>{offer.message}</Text>
                  </View>
                )}

                {offer.counterOffer && (
                  <View style={styles.counterOfferContainer}>
                    <Text style={styles.counterOfferTitle}>Counter Offer:</Text>
                    <Text style={styles.counterOfferAmount}>
                      ${offer.counterOffer.amount.toLocaleString()}
                    </Text>
                    {offer.counterOffer.message && (
                      <Text style={styles.counterOfferMessage}>
                        {offer.counterOffer.message}
                      </Text>
                    )}
                  </View>
                )}

                {userRole === 'seller' && offer.status === 'pending' && (
                  <View style={styles.actionButtons}>
                    <Button
                      title="Accept"
                      onPress={() => handleAcceptOffer(offer.id)}
                      size="small"
                      style={styles.acceptButton}
                      disabled={isSubmitting}
                    />
                    <Button
                      title="Counter"
                      onPress={() => setSelectedOffer(offer.id)}
                      variant="outline"
                      size="small"
                      style={styles.counterButton}
                      disabled={isSubmitting}
                    />
                    <Button
                      title="Reject"
                      onPress={() => handleRejectOffer(offer.id)}
                      variant="danger"
                      size="small"
                      style={styles.rejectButton}
                      disabled={isSubmitting}
                    />
                  </View>
                )}

                {userRole === 'buyer' && offer.status === 'pending' && onWithdrawOffer && (
                  <View style={styles.actionButtons}>
                    <Button
                      title="Withdraw Offer"
                      onPress={() => handleWithdrawOffer(offer.id)}
                      variant="outline"
                      size="small"
                      disabled={isSubmitting}
                    />
                  </View>
                )}

                {selectedOffer === offer.id && (
                  <View style={styles.counterOfferForm}>
                    <Text style={styles.counterFormTitle}>Make Counter Offer</Text>
                    <TextInput
                      style={styles.counterAmountInput}
                      value={counterAmount}
                      onChangeText={setCounterAmount}
                      placeholder="Counter offer amount"
                      keyboardType="numeric"
                      placeholderTextColor={Colors.textLight}
                    />
                    <TextInput
                      style={styles.counterMessageInput}
                      value={counterMessage}
                      onChangeText={setCounterMessage}
                      placeholder="Message to buyer..."
                      multiline
                      numberOfLines={3}
                      textAlignVertical="top"
                      placeholderTextColor={Colors.textLight}
                    />
                    <View style={styles.counterFormButtons}>
                      <Button
                        title="Cancel"
                        onPress={() => setSelectedOffer(null)}
                        variant="outline"
                        size="small"
                        style={styles.cancelCounterButton}
                      />
                      <Button
                        title="Send Counter"
                        onPress={() => handleCounterOffer(offer.id)}
                        size="small"
                        style={styles.sendCounterButton}
                        disabled={!counterAmount || !counterMessage.trim()}
                      />
                    </View>
                  </View>
                )}
              </View>
            ))
          )}
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
    backgroundColor: Colors.white,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: Colors.text,
  },
  closeButton: {
    padding: 4,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  listingInfo: {
    backgroundColor: Colors.white,
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  listingTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 8,
  },
  askingPrice: {
    fontSize: 16,
    color: Colors.primary,
    fontWeight: '500',
  },
  emptyState: {
    backgroundColor: Colors.white,
    padding: 32,
    borderRadius: 12,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: Colors.textLight,
    textAlign: 'center',
  },
  offerCard: {
    backgroundColor: Colors.white,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.divider,
  },
  offerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  offerInfo: {
    flex: 1,
  },
  buyerName: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 4,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusText: {
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 4,
  },
  offerDate: {
    fontSize: 12,
    color: Colors.textLight,
  },
  offerAmount: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  amountText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.primary,
    marginLeft: 4,
  },
  discountText: {
    fontSize: 14,
    color: Colors.success,
    marginLeft: 8,
  },
  messageContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: Colors.background,
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  messageText: {
    fontSize: 14,
    color: Colors.text,
    marginLeft: 8,
    flex: 1,
    lineHeight: 20,
  },
  counterOfferContainer: {
    backgroundColor: Colors.info + '20',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
    borderLeftWidth: 3,
    borderLeftColor: Colors.info,
  },
  counterOfferTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.info,
    marginBottom: 4,
  },
  counterOfferAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 4,
  },
  counterOfferMessage: {
    fontSize: 14,
    color: Colors.text,
    lineHeight: 18,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  acceptButton: {
    flex: 1,
    marginRight: 4,
  },
  counterButton: {
    flex: 1,
    marginHorizontal: 4,
  },
  rejectButton: {
    flex: 1,
    marginLeft: 4,
  },
  counterOfferForm: {
    marginTop: 16,
    padding: 16,
    backgroundColor: Colors.background,
    borderRadius: 8,
  },
  counterFormTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 12,
  },
  counterAmountInput: {
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.divider,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: Colors.text,
    marginBottom: 12,
  },
  counterMessageInput: {
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.divider,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: Colors.text,
    minHeight: 80,
    marginBottom: 12,
  },
  counterFormButtons: {
    flexDirection: 'row',
  },
  cancelCounterButton: {
    flex: 1,
    marginRight: 8,
  },
  sendCounterButton: {
    flex: 1,
    marginLeft: 8,
  },
});