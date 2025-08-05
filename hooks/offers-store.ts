import AsyncStorage from '@react-native-async-storage/async-storage';
import createContextHook from '@nkzw/create-context-hook';
import { useCallback, useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { Offer } from '@/types';
import { useAuth } from './auth-store';
import { useMessages } from './messages-store';
import { useListings } from './listings-store';
import { usePayment } from './payment-store';

const OFFERS_KEY = 'agritrader-offers';

export const [OffersContext, useOffers] = createContextHook(() => {
  const { user } = useAuth();
  const messagesHook = useMessages();
  const { listings } = useListings();
  const paymentHook = usePayment();
  
  const sendSystemMessage = messagesHook?.sendSystemMessage || (() => Promise.resolve(false));
  const processEscrowPayment = paymentHook?.processEscrowPayment || (() => Promise.resolve({ success: false, error: 'Payment system not available' }));
  
  const [offers, setOffers] = useState<Offer[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    loadOffers();
  }, []);

  const loadOffers = async () => {
    try {
      setIsLoading(true);
      const storedOffers = await AsyncStorage.getItem(OFFERS_KEY);
      
      if (storedOffers) {
        setOffers(JSON.parse(storedOffers));
      } else {
        // Initialize with some sample offers for testing
        const sampleOffers: Offer[] = [
          {
            id: 'offer_sample_1',
            listingId: '1',
            buyerId: '2',
            buyerName: 'John Smith',
            sellerId: '1',
            amount: 4500,
            originalPrice: 5000,
            message: 'I\'m very interested in your cattle. This is a fair offer for a quick sale.',
            status: 'pending',
            expiresAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
            createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
            updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
          }
        ];
        setOffers(sampleOffers);
        await AsyncStorage.setItem(OFFERS_KEY, JSON.stringify(sampleOffers));
      }
    } catch (error) {
      console.error('Failed to load offers:', error);
      setOffers([]);
    } finally {
      setIsLoading(false);
    }
  };

  const saveOffers = async (newOffers: Offer[]) => {
    try {
      await AsyncStorage.setItem(OFFERS_KEY, JSON.stringify(newOffers));
    } catch (error) {
      console.error('Failed to save offers:', error);
    }
  };

  const makeOffer = async (
    listingId: string,
    sellerId: string,
    amount: number,
    originalPrice: number,
    message: string,
    buyer: { id: string; name: string }
  ) => {
    try {
      // Check if user already has a pending offer for this listing
      const existingOffer = offers.find(
        offer => offer.listingId === listingId && 
        offer.buyerId === buyer.id && 
        offer.status === 'pending'
      );

      if (existingOffer) {
        Alert.alert('Error', 'You already have a pending offer for this listing');
        return false;
      }

      const newOffer: Offer = {
        id: `offer_${Date.now()}`,
        listingId,
        buyerId: buyer.id,
        buyerName: buyer.name,
        sellerId,
        amount,
        originalPrice,
        message,
        status: 'pending',
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      const updatedOffers = [...offers, newOffer];
      setOffers(updatedOffers);
      await saveOffers(updatedOffers);

      // Find the listing to get its title
      const listing = listings.find(l => l.id === listingId);
      const listingTitle = listing?.title || 'Listing';

      // Send system messages to both buyer and seller
      if (sendSystemMessage) {
        await sendSystemMessage(
          buyer.id,
          sellerId,
          listingId,
          listingTitle,
          `✅ You made an offer of ${amount.toFixed(2)} for "${listingTitle}". Waiting for seller's response.`,
          'offer',
          {
            offerId: newOffer.id,
            offerAmount: amount,
            offerStatus: 'pending',
            actionRequired: false
          }
        );

        await sendSystemMessage(
          sellerId,
          buyer.id,
          listingId,
          listingTitle,
          `📩 You received a new offer of ${amount.toFixed(2)} from ${buyer.name} for "${listingTitle}". Tap to respond.`,
          'offer',
          {
            offerId: newOffer.id,
            offerAmount: amount,
            offerStatus: 'pending',
            actionRequired: true
          }
        );
      }

      return true;
    } catch (error) {
      console.error('Make offer error:', error);
      Alert.alert('Error', 'Failed to make offer. Please try again.');
      return false;
    }
  };

  const respondToOffer = async (
    offerId: string,
    response: 'accepted' | 'rejected',
    counterAmount?: number,
    counterMessage?: string
  ) => {
    try {
      const offerIndex = offers.findIndex(offer => offer.id === offerId);
      if (offerIndex === -1) return false;

      const updatedOffer = { ...offers[offerIndex] };
      
      if (response === 'accepted') {
        updatedOffer.status = 'accepted';
      } else if (response === 'rejected') {
        updatedOffer.status = 'rejected';
      }

      if (counterAmount && counterMessage) {
        updatedOffer.status = 'countered';
        updatedOffer.counterOffer = {
          amount: counterAmount,
          message: counterMessage,
          createdAt: new Date().toISOString()
        };
      }

      updatedOffer.updatedAt = new Date().toISOString();

      const updatedOffers = [...offers];
      updatedOffers[offerIndex] = updatedOffer;
      
      setOffers(updatedOffers);
      await saveOffers(updatedOffers);

      // Find the listing to get its title
      const listing = listings.find(l => l.id === updatedOffer.listingId);
      const listingTitle = listing?.title || 'Listing';

      // Send system messages based on response
      if (sendSystemMessage) {
        if (response === 'accepted') {
          await sendSystemMessage(
            updatedOffer.buyerId,
            updatedOffer.sellerId,
            updatedOffer.listingId,
            listingTitle,
            `🎉 Your offer of ${updatedOffer.amount.toFixed(2)} for "${listingTitle}" has been accepted! You can now proceed with secure payment.`,
            'offer',
            {
              offerId: updatedOffer.id,
              offerAmount: updatedOffer.amount,
              offerStatus: 'accepted',
              actionRequired: true
            }
          );

          await sendSystemMessage(
            updatedOffer.sellerId,
            updatedOffer.buyerId,
            updatedOffer.listingId,
            listingTitle,
            `✅ You accepted the offer of ${updatedOffer.amount.toFixed(2)} from ${updatedOffer.buyerName}. Waiting for buyer to complete payment.`,
            'offer',
            {
              offerId: updatedOffer.id,
              offerAmount: updatedOffer.amount,
              offerStatus: 'accepted',
              actionRequired: false
            }
          );
        } else if (response === 'rejected') {
          await sendSystemMessage(
            updatedOffer.buyerId,
            updatedOffer.sellerId,
            updatedOffer.listingId,
            listingTitle,
            `❌ Your offer of ${updatedOffer.amount.toFixed(2)} for "${listingTitle}" has been declined.`,
            'offer',
            {
              offerId: updatedOffer.id,
              offerAmount: updatedOffer.amount,
              offerStatus: 'rejected',
              actionRequired: false
            }
          );

          await sendSystemMessage(
            updatedOffer.sellerId,
            updatedOffer.buyerId,
            updatedOffer.listingId,
            listingTitle,
            `🚫 You declined the offer of ${updatedOffer.amount.toFixed(2)} from ${updatedOffer.buyerName}.`,
            'offer',
            {
              offerId: updatedOffer.id,
              offerAmount: updatedOffer.amount,
              offerStatus: 'rejected',
              actionRequired: false
            }
          );
        } else if (counterAmount && counterMessage) {
          await sendSystemMessage(
            updatedOffer.buyerId,
            updatedOffer.sellerId,
            updatedOffer.listingId,
            listingTitle,
            `🔄 The seller countered your offer with ${counterAmount.toFixed(2)} for "${listingTitle}". ${counterMessage ? `Message: "${counterMessage}"` : ''}`,
            'offer',
            {
              offerId: updatedOffer.id,
              offerAmount: counterAmount,
              offerStatus: 'countered',
              actionRequired: true
            }
          );

          await sendSystemMessage(
            updatedOffer.sellerId,
            updatedOffer.buyerId,
            updatedOffer.listingId,
            listingTitle,
            `💰 You made a counter offer of ${counterAmount.toFixed(2)} to ${updatedOffer.buyerName}. Waiting for their response.`,
            'offer',
            {
              offerId: updatedOffer.id,
              offerAmount: counterAmount,
              offerStatus: 'countered',
              actionRequired: false
            }
          );
        }
      }

      return true;
    } catch (error) {
      console.error('Respond to offer error:', error);
      Alert.alert('Error', 'Failed to respond to offer. Please try again.');
      return false;
    }
  };

  const withdrawOffer = async (offerId: string, userId: string) => {
    try {
      const offer = offers.find(o => o.id === offerId);
      if (!offer || offer.buyerId !== userId) {
        Alert.alert('Error', 'You can only withdraw your own offers');
        return false;
      }

      if (offer.status !== 'pending') {
        Alert.alert('Error', 'You can only withdraw pending offers');
        return false;
      }

      const updatedOffers = offers.filter(o => o.id !== offerId);
      setOffers(updatedOffers);
      await saveOffers(updatedOffers);
      return true;
    } catch (error) {
      console.error('Withdraw offer error:', error);
      Alert.alert('Error', 'Failed to withdraw offer. Please try again.');
      return false;
    }
  };

  const getOffersForListing = useCallback((listingId: string) => {
    return offers.filter(offer => offer.listingId === listingId);
  }, [offers]);

  const getOffersForBuyer = useCallback((buyerId: string) => {
    return offers.filter(offer => offer.buyerId === buyerId);
  }, [offers]);

  const getOffersForSeller = useCallback((sellerId: string) => {
    return offers.filter(offer => offer.sellerId === sellerId);
  }, [offers]);

  const getPendingOffersCount = useCallback((userId: string) => {
    return offers.filter(
      offer => offer.sellerId === userId && offer.status === 'pending'
    ).length;
  }, [offers]);

  const hasUserMadeOffer = useCallback((listingId: string, userId: string) => {
    return offers.some(
      offer => offer.listingId === listingId && 
      offer.buyerId === userId && 
      offer.status === 'pending'
    );
  }, [offers]);

  return {
    offers,
    isLoading,
    makeOffer,
    respondToOffer,
    withdrawOffer,
    getOffersForListing,
    getOffersForBuyer,
    getOffersForSeller,
    getPendingOffersCount,
    hasUserMadeOffer,
    loadOffers,
    processOfferPayment: async (
      offerId: string,
      paymentMethodId: string
    ): Promise<{ success: boolean; transactionId?: string; escrowId?: string; error?: string }> => {
      try {
        if (!user) {
          return { success: false, error: 'User not authenticated' };
        }

        const offer = offers.find(o => o.id === offerId);
        if (!offer) {
          return { success: false, error: 'Offer not found' };
        }

        if (offer.buyerId !== user.id) {
          return { success: false, error: 'Not authorized to pay for this offer' };
        }

        if (offer.status !== 'accepted') {
          return { success: false, error: 'Offer must be accepted before payment' };
        }

        const listing = listings.find(l => l.id === offer.listingId);
        if (!listing) {
          return { success: false, error: 'Listing not found' };
        }

        // Process escrow payment
        const paymentResult = await processEscrowPayment(
          offer.amount,
          paymentMethodId,
          offer.listingId,
          offer.sellerId,
          offer.buyerId,
          offer.id
        );

        if (paymentResult.success && sendSystemMessage) {
          // Send system messages about payment completion
          await sendSystemMessage(
            offer.buyerId,
            offer.sellerId,
            offer.listingId,
            listing.title,
            `🔒 Payment of ${offer.amount.toFixed(2)} has been secured in escrow for "${listing.title}". Both parties must confirm transaction completion to release funds.`,
            'system',
            {
              offerId: offer.id,
              offerAmount: offer.amount,
              transactionId: paymentResult.transactionId,
              escrowId: paymentResult.escrowId,
              actionRequired: false
            }
          );

          await sendSystemMessage(
            offer.sellerId,
            offer.buyerId,
            offer.listingId,
            listing.title,
            `💰 Payment of ${offer.amount.toFixed(2)} from ${offer.buyerName} is now held in secure escrow. Complete the transaction and both parties must confirm to release funds.`,
            'system',
            {
              offerId: offer.id,
              offerAmount: offer.amount,
              transactionId: paymentResult.transactionId,
              escrowId: paymentResult.escrowId,
              actionRequired: false
            }
          );
        }

        return paymentResult;
      } catch (error) {
        console.error('Process offer payment error:', error);
        return { success: false, error: 'Failed to process payment' };
      }
    },
    sendOfferCompletionMessage: async (
      offerId: string,
      transactionCompleted: boolean,
      bothPartiesConfirmed: boolean
    ) => {
      try {
        const offer = offers.find(o => o.id === offerId);
        if (!offer) return;

        const listing = listings.find(l => l.id === offer.listingId);
        if (!listing) return;

        if (transactionCompleted && bothPartiesConfirmed && sendSystemMessage) {
          // Send completion messages
          await sendSystemMessage(
            offer.buyerId,
            offer.sellerId,
            offer.listingId,
            listing.title,
            `🎉 Transaction completed! Funds have been released to the seller. Thank you for using AgriTrader's secure escrow system.`,
            'system',
            {
              offerId: offer.id,
              offerAmount: offer.amount,
              actionRequired: false
            }
          );

          await sendSystemMessage(
            offer.sellerId,
            offer.buyerId,
            offer.listingId,
            listing.title,
            `💸 Payment of ${(offer.amount * 0.95).toFixed(2)} has been released to your account (5% commission deducted). Transaction completed successfully!`,
            'system',
            {
              offerId: offer.id,
              offerAmount: offer.amount,
              actionRequired: false
            }
          );
        }
      } catch (error) {
        console.error('Send offer completion message error:', error);
      }
    }
  };
});