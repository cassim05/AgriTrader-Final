import React from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TouchableOpacity, 
  Dimensions,
  Image
} from 'react-native';
import { useRouter } from 'expo-router';
import { Heart, Star, MapPin, Clock, Crown } from 'lucide-react-native';
import { Listing } from '@/types';
import { Colors } from '@/constants/colors';
import { useListings } from '@/hooks/listings-store';
import { useAuth } from '@/hooks/auth-store';

interface ListingCardProps {
  listing: Listing;
  showFavoriteButton?: boolean;
  showDistance?: boolean;
  distance?: number;
  showRating?: boolean;
  sellerRating?: number;
}

const { width } = Dimensions.get('window');
const cardWidth = width / 2 - 24;

export const ListingCard: React.FC<ListingCardProps> = ({ 
  listing,
  showFavoriteButton = true,
  showDistance = false,
  distance,
  showRating = false,
  sellerRating
}) => {
  const router = useRouter();
  const { user } = useAuth();
  const { toggleFavorite, isFavorite } = useListings();
  const favorite = isFavorite(listing.id);

  const handlePress = () => {
    router.push(`/listing/${listing.id}` as any);
  };

  const handleFavoritePress = () => {
    if (user) {
      toggleFavorite(listing.id, user.id);
    }
  };

  const formatPrice = (price: number) => {
    return `${price.toLocaleString()}`;
  };

  const formatTimeAgo = (dateString: string) => {
    const now = new Date();
    const listingTime = new Date(dateString);
    const diffInHours = Math.floor((now.getTime() - listingTime.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just posted';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    return `${Math.floor(diffInHours / 24)}d ago`;
  };

  const formatDistance = (dist: number) => {
    if (dist < 1) return `${Math.round(dist * 1000)}m away`;
    return `${dist.toFixed(1)}km away`;
  };

  return (
    <TouchableOpacity 
      style={styles.card} 
      onPress={handlePress}
      testID={`listing-card-${listing.id}`}
    >
      <View style={styles.imageContainer}>
        <Image 
          source={{ uri: listing.images[0] }} 
          style={styles.image}
          resizeMode="cover"
        />
        {showFavoriteButton && (
          <TouchableOpacity 
            style={styles.favoriteButton} 
            onPress={handleFavoritePress}
          >
            <Heart 
              size={20} 
              color={favorite ? Colors.error : Colors.white} 
              fill={favorite ? Colors.error : 'transparent'} 
            />
          </TouchableOpacity>
        )}
        
        {listing.isPremium && (
          <View style={styles.premiumBadge}>
            <Crown size={16} color={Colors.warning} />
          </View>
        )}
        
        <View style={styles.statusBadge}>
          <Text style={styles.statusText}>{listing.animalType}</Text>
        </View>
        
        <View style={styles.timeStamp}>
          <Clock size={12} color={Colors.white} />
          <Text style={styles.timeText}>{formatTimeAgo(listing.createdAt)}</Text>
        </View>
      </View>
      <View style={styles.content}>
        <View style={styles.priceRow}>
          <Text style={styles.price}>{formatPrice(listing.price)}</Text>
          {showRating && sellerRating && (
            <View style={styles.ratingContainer}>
              <Star size={14} color={Colors.warning} fill={Colors.warning} />
              <Text style={styles.ratingText}>{sellerRating.toFixed(1)}</Text>
            </View>
          )}
        </View>
        
        <Text style={styles.title} numberOfLines={2}>{listing.title}</Text>
        
        <View style={styles.details}>
          <Text style={styles.breed}>{listing.breed}</Text>
          {showDistance && distance && (
            <View style={styles.distanceContainer}>
              <MapPin size={12} color={Colors.textLight} />
              <Text style={styles.distance}>{formatDistance(distance)}</Text>
            </View>
          )}
        </View>
        
        <Text style={styles.location} numberOfLines={1}>{listing.location}</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    width: cardWidth,
    backgroundColor: Colors.white,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 16,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  imageContainer: {
    position: 'relative',
    height: 140,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  favoriteButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 20,
    padding: 8,
  },
  statusBadge: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    backgroundColor: Colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  premiumBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: 'rgba(255, 193, 7, 0.9)',
    borderRadius: 12,
    padding: 4,
  },
  timeStamp: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    gap: 2,
  },
  timeText: {
    color: Colors.white,
    fontSize: 10,
    fontWeight: '500',
  },
  statusText: {
    color: Colors.white,
    fontSize: 12,
    fontWeight: '600',
  },
  content: {
    padding: 12,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  price: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  ratingText: {
    fontSize: 12,
    color: Colors.textLight,
    fontWeight: '500',
  },
  title: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.text,
    marginBottom: 8,
    height: 40,
  },
  details: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  breed: {
    fontSize: 12,
    color: Colors.textLight,
    flex: 1,
  },
  distanceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  distance: {
    fontSize: 12,
    color: Colors.textLight,
  },
  location: {
    fontSize: 12,
    color: Colors.textLight,
  },
});