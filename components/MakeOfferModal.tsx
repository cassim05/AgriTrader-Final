import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Modal,
  TouchableOpacity,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView
} from 'react-native';
import { X, DollarSign, MessageSquare, TrendingDown } from 'lucide-react-native';
import { Colors } from '@/constants/colors';
import { Button } from './Button';
import { Listing } from '@/types';

interface MakeOfferModalProps {
  visible: boolean;
  onClose: () => void;
  listing: Listing;
  onMakeOffer: (amount: number, message: string) => Promise<boolean>;
}

export function MakeOfferModal({ visible, onClose, listing, onMakeOffer }: MakeOfferModalProps) {
  const [offerAmount, setOfferAmount] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const handleClose = () => {
    setOfferAmount('');
    setMessage('');
    setIsSubmitting(false);
    onClose();
  };

  const handleSubmit = async () => {
    const amount = parseFloat(offerAmount);
    
    if (!amount || amount <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid offer amount');
      return;
    }

    if (amount >= listing.price) {
      Alert.alert(
        'Offer Too High',
        'Your offer should be less than the asking price. Consider buying at full price instead.'
      );
      return;
    }

    if (amount < listing.price * 0.1) {
      Alert.alert(
        'Offer Too Low',
        'Your offer seems unreasonably low. Please make a fair offer.'
      );
      return;
    }

    if (!message.trim()) {
      Alert.alert('Message Required', 'Please include a message with your offer');
      return;
    }

    setIsSubmitting(true);
    
    try {
      const success = await onMakeOffer(amount, message.trim());
      if (success) {
        Alert.alert(
          'Offer Sent!',
          'Your offer has been sent to the seller. You will be notified when they respond.',
          [{ text: 'OK', onPress: handleClose }]
        );
      }
    } catch (error) {
      console.error('Submit offer error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const calculateDiscount = () => {
    const amount = parseFloat(offerAmount);
    if (!amount || amount <= 0) return 0;
    return ((listing.price - amount) / listing.price * 100);
  };

  const getDiscountColor = () => {
    const discount = calculateDiscount();
    if (discount < 10) return Colors.success;
    if (discount < 25) return Colors.warning;
    return Colors.error;
  };

  const suggestedOffers = [
    Math.round(listing.price * 0.9),
    Math.round(listing.price * 0.8),
    Math.round(listing.price * 0.75)
  ];

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView 
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Make an Offer</Text>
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

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Your Offer</Text>
            <View style={styles.inputContainer}>
              <DollarSign size={20} color={Colors.textLight} style={styles.inputIcon} />
              <TextInput
                style={styles.amountInput}
                value={offerAmount}
                onChangeText={setOfferAmount}
                placeholder="Enter your offer amount"
                keyboardType="numeric"
                placeholderTextColor={Colors.textLight}
              />
            </View>
            
            {offerAmount && parseFloat(offerAmount) > 0 && (
              <View style={styles.discountInfo}>
                <TrendingDown size={16} color={getDiscountColor()} />
                <Text style={[styles.discountText, { color: getDiscountColor() }]}>
                  {calculateDiscount().toFixed(1)}% below asking price
                </Text>
              </View>
            )}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Quick Offers</Text>
            <View style={styles.suggestedOffers}>
              {suggestedOffers.map((amount, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.suggestedOffer}
                  onPress={() => setOfferAmount(amount.toString())}
                >
                  <Text style={styles.suggestedAmount}>${amount.toLocaleString()}</Text>
                  <Text style={styles.suggestedDiscount}>
                    {((listing.price - amount) / listing.price * 100).toFixed(0)}% off
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Message to Seller</Text>
            <View style={styles.messageContainer}>
              <MessageSquare size={20} color={Colors.textLight} style={styles.messageIcon} />
              <TextInput
                style={styles.messageInput}
                value={message}
                onChangeText={setMessage}
                placeholder="Explain why you're making this offer..."
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                placeholderTextColor={Colors.textLight}
              />
            </View>
            
            <View style={styles.messageTemplates}>
              <TouchableOpacity
                style={styles.templateButton}
                onPress={() => setMessage("I'm very interested in this animal and would like to make a fair offer. I'm a serious buyer and can complete the transaction quickly.")}
              >
                <Text style={styles.templateText}>Serious buyer template</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.templateButton}
                onPress={() => setMessage("I love this animal and would provide an excellent home. I'm flexible on pickup/delivery arrangements.")}
              >
                <Text style={styles.templateText}>Good home template</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.offerTips}>
            <Text style={styles.tipsTitle}>💡 Offer Tips</Text>
            <Text style={styles.tipText}>• Be respectful and explain your reasoning</Text>
            <Text style={styles.tipText}>• Offers typically range from 75-90% of asking price</Text>
            <Text style={styles.tipText}>• Mention your experience or why you want this animal</Text>
            <Text style={styles.tipText}>• Be prepared to negotiate</Text>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <Button
            title="Cancel"
            onPress={handleClose}
            variant="outline"
            style={styles.cancelButton}
          />
          <Button
            title={isSubmitting ? "Sending..." : "Send Offer"}
            onPress={handleSubmit}
            disabled={isSubmitting || !offerAmount || !message.trim()}
            style={styles.submitButton}
          />
        </View>
      </KeyboardAvoidingView>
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
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 12,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: Colors.divider,
  },
  inputIcon: {
    marginRight: 8,
  },
  amountInput: {
    flex: 1,
    height: 48,
    fontSize: 16,
    color: Colors.text,
  },
  discountInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  discountText: {
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 4,
  },
  suggestedOffers: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  suggestedOffer: {
    flex: 1,
    backgroundColor: Colors.white,
    padding: 12,
    borderRadius: 8,
    marginHorizontal: 4,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.divider,
  },
  suggestedAmount: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
  },
  suggestedDiscount: {
    fontSize: 12,
    color: Colors.success,
    marginTop: 2,
  },
  messageContainer: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.divider,
    alignItems: 'flex-start',
  },
  messageIcon: {
    marginRight: 8,
    marginTop: 2,
  },
  messageInput: {
    flex: 1,
    fontSize: 16,
    color: Colors.text,
    minHeight: 80,
  },
  messageTemplates: {
    marginTop: 12,
  },
  templateButton: {
    backgroundColor: Colors.primaryLight,
    padding: 8,
    borderRadius: 6,
    marginBottom: 8,
  },
  templateText: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: '500',
  },
  offerTips: {
    backgroundColor: Colors.white,
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  tipsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 12,
  },
  tipText: {
    fontSize: 14,
    color: Colors.textLight,
    marginBottom: 4,
    lineHeight: 20,
  },
  footer: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
  },
  cancelButton: {
    flex: 1,
    marginRight: 8,
  },
  submitButton: {
    flex: 1,
    marginLeft: 8,
  },
});