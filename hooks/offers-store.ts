import AsyncStorage from '@react-native-async-storage/async-storage';
import createContextHook from '@nkzw/create-context-hook';
import { useCallback, useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { Offer } from '@/types';
import { useMessages } from './messages-store';
import { useListings } from './listings-store';

const OFFERS_KEY = 'agritrader-offers';

export const [OffersContext, useOffers] = createContextHook(() => {
  const { sendSystemMessage } = useMessages();
  const { listings } = useListings();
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

      // Send system message about the new offer
      const offerContent = `💰 New offer: ${buyer.name} offered R${amount.toLocaleString()} for "${listingTitle}" (${((originalPrice - amount) / originalPrice * 100).toFixed(1)}% below asking price)`;

      await sendSystemMessage(
        buyer.id,
        sellerId,
        listingId,
        listingTitle,
        offerContent,
        'offer',
        {
          offerId: newOffer.id,
          offerAmount: amount,
          offerStatus: 'pending',
          actionRequired: true
        }
      );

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

      // Send system message based on response
      let responseContent = '';

      if (response === 'accepted') {
        responseContent = `🎉 Offer accepted! ${updatedOffer.buyerName}'s offer of R${updatedOffer.amount.toLocaleString()} for "${listingTitle}" has been accepted. Payment can now proceed.`;
      } else if (response === 'rejected') {
        responseContent = `❌ Offer declined: The offer of R${updatedOffer.amount.toLocaleString()} for "${listingTitle}" was declined by the seller.`;
      } else if (counterAmount && counterMessage) {
        responseContent = `🔄 Counter-offer: Seller responded with R${counterAmount.toLocaleString()} for "${listingTitle}". Message: ${counterMessage}`;
      }

      // Send system message about the offer response
      await sendSystemMessage(
        updatedOffer.buyerId,
        updatedOffer.sellerId,
        updatedOffer.listingId,
        listingTitle,
        responseContent,
        'offer',
        {
          offerId: updatedOffer.id,
          offerAmount: counterAmount || updatedOffer.amount,
          offerStatus: updatedOffer.status,
          actionRequired: response === 'accepted'
        }
      );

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
    loadOffers
  };
});