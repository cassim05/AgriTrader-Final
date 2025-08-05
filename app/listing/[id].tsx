import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  ScrollView, 
  TouchableOpacity, 
  Alert,
  Share
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { 
  Heart, 
  Share2, 
  MapPin, 
  Calendar,
  DollarSign,
  Eye,
  ShoppingCart
} from 'lucide-react-native';
import { useAuth } from '@/hooks/auth-store';
import { useListings } from '@/hooks/listings-store';
import { useMessages } from '@/hooks/messages-store';
import { useOffers } from '@/hooks/offers-store';
import { Colors } from '@/constants/colors';
import { ImageCarousel } from '@/components/ImageCarousel';
import { Button } from '@/components/Button';
import { MakeOfferModal } from '@/components/MakeOfferModal';
import { OffersModal } from '@/components/OffersModal';
import { PaymentModal } from '@/components/PaymentModal';
import { EscrowConfirmationModal } from '@/components/EscrowConfirmationModal';
import { usePayment } from '@/hooks/payment-store';

export default function ListingDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  const { listings, toggleFavorite, isFavorite, deleteListing } = useListings();
  const { sendMessage } = useMessages();
  const { 
    makeOffer, 
    respondToOffer, 
    withdrawOffer, 
    getOffersForListing, 
    hasUserMadeOffer 
  } = useOffers();
  const { getEscrowTransactionByTransactionId } = usePayment();
  
  const [listing, setListing] = useState(listings.find(l => l.id === id));
  const [showContact, setShowContact] = useState(false);
  const [message, setMessage] = useState('');
  const [showMakeOffer, setShowMakeOffer] = useState(false);
  const [showOffers, setShowOffers] = useState(false);
  const [showEscrowConfirmation, setShowEscrowConfirmation] = useState(false);
  const [selectedEscrowTransaction, setSelectedEscrowTransaction] = useState<any>(null);
  const [userType, setUserType] = useState<'buyer' | 'seller'>('buyer');
  const [showPayment, setShowPayment] = useState(false);
  
  useEffect(() => {
    if (!listing && id) {
      const found = listings.find(l => l.id === id);
      if (found) {
        setListing(found);
      } else {
        // Listing not found, navigate back
        Alert.alert('Error', 'Listing not found');
        router.back();
      }
    }
  }, [id, listings, listing, router]);

  if (!listing) {
    return (
      <View style={styles.centered}>
        <Text>Loading...</Text>
      </View>
    );
  }

  const handleFavoriteToggle = () => {
    if (!isAuthenticated || !user) {
      Alert.alert(
        'Login Required',
        'You need to login to save favorites',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Login', onPress: () => router.push('/auth/login') }
        ]
      );
      return;
    }
    
    toggleFavorite(listing.id, user.id);
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Check out this ${listing.animalType} on AgriTrader: ${listing.title} - $${listing.price}`,
        // In a real app, you would include a deep link URL here
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const handleEdit = () => {
    router.push(`/listing/edit/${listing.id}` as any);
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Listing',
      'Are you sure you want to delete this listing? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            if (!user) return;
            const success = await deleteListing(listing.id, user);
            if (success) {
              router.back();
            }
          }
        }
      ]
    );
  };

  const handleContact = () => {
    if (!isAuthenticated) {
      Alert.alert(
        'Login Required',
        'You need to login to contact sellers',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Login', onPress: () => router.push('/auth/login') }
        ]
      );
      return;
    }
    
    setShowContact(true);
  };

  const handleSendMessage = async () => {
    if (!message.trim()) {
      Alert.alert('Error', 'Please enter a message');
      return;
    }
    
    const success = await sendMessage(listing.sellerId, listing.id, message);
    if (success) {
      Alert.alert(
        'Message Sent',
        'Your message has been sent to the seller',
        [
          { 
            text: 'View Messages', 
            onPress: () => router.push('/(tabs)/messages') 
          },
          { 
            text: 'Stay Here', 
            style: 'cancel' 
          }
        ]
      );
      setShowContact(false);
    } else {
      Alert.alert('Error', 'Failed to send message. Please try again.');
    }
  };

  const handleMakeOffer = () => {
    if (!isAuthenticated || !user) {
      Alert.alert(
        'Login Required',
        'You need to login to make offers',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Login', onPress: () => router.push('/auth/login') }
        ]
      );
      return;
    }

    if (isOwner) {
      Alert.alert('Error', 'You cannot make an offer on your own listing');
      return;
    }

    if (listing.status !== 'active') {
      Alert.alert('Error', 'This listing is no longer available for offers');
      return;
    }

    setShowMakeOffer(true);
  };

  const handleSubmitOffer = async (amount: number, message: string) => {
    if (!user) return false;
    
    return await makeOffer(
      listing.id,
      listing.sellerId,
      amount,
      listing.price,
      message,
      user
    );
  };

  const handleViewOffers = () => {
    if (!isAuthenticated || !user) {
      Alert.alert(
        'Login Required',
        'You need to login to view offers',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Login', onPress: () => router.push('/auth/login') }
        ]
      );
      return;
    }

    setShowOffers(true);
  };

  const handleRespondToOffer = async (
    offerId: string, 
    response: 'accepted' | 'rejected', 
    counterAmount?: number, 
    counterMessage?: string
  ) => {
    return await respondToOffer(offerId, response, counterAmount, counterMessage);
  };

  const handleWithdrawOffer = async (offerId: string) => {
    if (!user) return false;
    return await withdrawOffer(offerId, user.id);
  };

  const handleBuyNow = () => {
    if (!isAuthenticated || !user) {
      Alert.alert(
        'Login Required',
        'You need to login to purchase items',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Login', onPress: () => router.push('/auth/login') }
        ]
      );
      return;
    }

    if (isOwner) {
      Alert.alert('Error', 'You cannot purchase your own listing');
      return;
    }

    if (listing.status !== 'active') {
      Alert.alert('Error', 'This listing is no longer available for purchase');
      return;
    }

    Alert.alert(
      'Buy Now',
      `Are you sure you want to buy "${listing.title}" for ${listing.price.toLocaleString()}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Continue to Payment',
          onPress: () => setShowPayment(true)
        }
      ]
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const isOwner = user?.id === listing.sellerId;
  const isAdmin = user?.role === 'admin';
  const canEdit = isOwner || isAdmin;
  const listingOffers = getOffersForListing(listing.id);
  const userHasOffer = user ? hasUserMadeOffer(listing.id, user.id) : false;
  const pendingOffersCount = listingOffers.filter(offer => offer.status === 'pending').length;

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <ImageCarousel images={listing.images} height={300} />
      
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.price}>${listing.price.toLocaleString()}</Text>
          <View style={styles.actions}>
            <TouchableOpacity 
              style={styles.actionButton} 
              onPress={handleFavoriteToggle}
            >
              <Heart 
                size={24} 
                color={isFavorite(listing.id) ? Colors.error : Colors.textLight} 
                fill={isFavorite(listing.id) ? Colors.error : 'transparent'} 
              />
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.actionButton} 
              onPress={handleShare}
            >
              <Share2 size={24} color={Colors.textLight} />
            </TouchableOpacity>
          </View>
        </View>
        
        <Text style={styles.title}>{listing.title}</Text>
        
        <View style={styles.infoRow}>
          <View style={styles.infoItem}>
            <MapPin size={16} color={Colors.textLight} />
            <Text style={styles.infoText}>{listing.location}</Text>
          </View>
          <View style={styles.infoItem}>
            <Calendar size={16} color={Colors.textLight} />
            <Text style={styles.infoText}>
              Listed on {formatDate(listing.createdAt)}
            </Text>
          </View>
        </View>
        
        <View style={styles.detailsContainer}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Animal Type</Text>
            <Text style={styles.detailValue}>{listing.animalType}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Breed</Text>
            <Text style={styles.detailValue}>{listing.breed}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Status</Text>
            <View style={[
              styles.statusBadge,
              listing.status === 'active' ? styles.activeStatus : 
              listing.status === 'sold' ? styles.soldStatus :
              styles.pendingStatus
            ]}>
              <Text style={styles.statusText}>
                {listing.status.charAt(0).toUpperCase() + listing.status.slice(1)}
              </Text>
            </View>
          </View>
        </View>
        
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Description</Text>
          <Text style={styles.description}>{listing.description}</Text>
        </View>
        
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Seller Information</Text>
          <Text style={styles.sellerName}>{listing.sellerName}</Text>
          
          {showContact ? (
            <View style={styles.contactForm}>
              <Text style={styles.contactPrompt}>
                Send a message to the seller about this listing:
              </Text>
              <Button
                title="I'm interested in this listing"
                onPress={() => setMessage("I'm interested in this listing. Is it still available?")}
                variant="outline"
                size="small"
                style={styles.messageTemplate}
              />
              <Button
                title="Can I see it in person?"
                onPress={() => setMessage("I'm interested in this listing. Can I arrange a time to see it in person?")}
                variant="outline"
                size="small"
                style={styles.messageTemplate}
              />
              <Button
                title="Send Message"
                onPress={handleSendMessage}
                style={styles.sendButton}
              />
              <Button
                title="Cancel"
                onPress={() => setShowContact(false)}
                variant="outline"
                style={styles.cancelButton}
              />
            </View>
          ) : (
            <Button
              title="Contact Seller"
              onPress={handleContact}
              style={styles.contactButton}
            />
          )}
        </View>
        
        {!isOwner && listing.status === 'active' && (
          <View style={styles.buyerActions}>
            <Button
              title="Buy Now"
              onPress={handleBuyNow}
              style={styles.buyNowButton}
              icon={<ShoppingCart size={20} color={Colors.white} />}
            />
            <Button
              title={userHasOffer ? "Update Offer" : "Make Offer"}
              onPress={handleMakeOffer}
              variant="outline"
              style={styles.makeOfferButton}
              icon={<DollarSign size={20} color={Colors.primary} />}
            />
            {listingOffers.length > 0 && (
              <Button
                title="View Your Offers"
                onPress={handleViewOffers}
                variant="outline"
                size="small"
                style={styles.viewOffersButton}
                icon={<Eye size={16} color={Colors.primary} />}
              />
            )}
          </View>
        )}

        {isOwner && pendingOffersCount > 0 && (
          <View style={styles.sellerOffers}>
            <Button
              title={`View Offers (${pendingOffersCount})`}
              onPress={handleViewOffers}
              style={styles.viewOffersButton}
              icon={<DollarSign size={20} color={Colors.white} />}
            />
          </View>
        )}
        
        {canEdit && (
          <View style={styles.ownerActions}>
            <Button
              title="Edit Listing"
              onPress={handleEdit}
              variant="outline"
              style={styles.editButton}
            />
            <Button
              title="Delete Listing"
              onPress={handleDelete}
              variant="danger"
              style={styles.deleteButton}
            />
          </View>
        )}
      </View>
      
      <MakeOfferModal
        visible={showMakeOffer}
        onClose={() => setShowMakeOffer(false)}
        listing={listing}
        onMakeOffer={handleSubmitOffer}
      />
      
      <OffersModal
        visible={showOffers}
        onClose={() => setShowOffers(false)}
        listing={listing}
        offers={listingOffers}
        onRespondToOffer={handleRespondToOffer}
        userRole={isOwner ? 'seller' : 'buyer'}
        onWithdrawOffer={!isOwner ? handleWithdrawOffer : undefined}
      />
      
      <PaymentModal
        visible={showPayment}
        onClose={() => setShowPayment(false)}
        paymentType="listing_purchase"
        amount={listing.price}
        description={`Purchase: ${listing.title}`}
        listing={listing}
        metadata={{
          listingId: listing.id,
          sellerId: listing.sellerId,
          buyerId: user?.id,
          isOffer: false
        }}
        onSuccess={(transactionId?: string) => {
          // Find the escrow transaction and show confirmation modal
          const escrowTransaction = transactionId ? getEscrowTransactionByTransactionId(transactionId) : null;
          if (escrowTransaction) {
            setSelectedEscrowTransaction(escrowTransaction);
            setUserType(user?.id === listing.sellerId ? 'seller' : 'buyer');
          }
          
          Alert.alert(
            'Payment Secured!',
            'Your payment has been secured in escrow. Both you and the seller will receive instructions to complete the transaction.',
            [
              {
                text: 'View Escrow Details',
                onPress: () => {
                  setShowPayment(false);
                  if (escrowTransaction) {
                    setShowEscrowConfirmation(true);
                  }
                }
              },
              {
                text: 'View Messages',
                onPress: () => {
                  setShowPayment(false);
                  router.push('/(tabs)/messages');
                }
              },
              {
                text: 'OK',
                onPress: () => setShowPayment(false)
              }
            ]
          );
        }}
      />
      
      {selectedEscrowTransaction && (
        <EscrowConfirmationModal
          visible={showEscrowConfirmation}
          onClose={() => setShowEscrowConfirmation(false)}
          escrowTransaction={selectedEscrowTransaction}
          userType={userType}
        />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  price: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.text,
  },
  actions: {
    flexDirection: 'row',
  },
  actionButton: {
    padding: 8,
    marginLeft: 8,
  },
  title: {
    fontSize: 22,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 16,
    flexWrap: 'wrap',
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: Colors.textLight,
    marginLeft: 6,
  },
  detailsContainer: {
    backgroundColor: Colors.white,
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  detailLabel: {
    fontSize: 16,
    color: Colors.textLight,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.text,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 16,
  },
  activeStatus: {
    backgroundColor: Colors.success,
  },
  soldStatus: {
    backgroundColor: Colors.error,
  },
  pendingStatus: {
    backgroundColor: Colors.warning,
  },
  statusText: {
    color: Colors.white,
    fontWeight: '600',
    fontSize: 14,
  },
  section: {
    backgroundColor: Colors.white,
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 12,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    color: Colors.text,
  },
  sellerName: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.text,
    marginBottom: 12,
  },
  contactButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  contactForm: {
    marginTop: 12,
  },
  contactPrompt: {
    fontSize: 14,
    color: Colors.text,
    marginBottom: 12,
  },
  messageTemplate: {
    marginBottom: 8,
  },
  sendButton: {
    marginTop: 8,
  },
  cancelButton: {
    marginTop: 8,
  },
  ownerActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  editButton: {
    flex: 1,
    marginRight: 8,
  },
  deleteButton: {
    flex: 1,
    marginLeft: 8,
  },
  buyerActions: {
    marginBottom: 16,
  },
  buyNowButton: {
    marginBottom: 12,
  },
  makeOfferButton: {
    marginBottom: 8,
  },
  viewOffersButton: {
    marginBottom: 8,
  },
  sellerOffers: {
    marginBottom: 16,
  },
});