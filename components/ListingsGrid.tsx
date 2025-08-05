import React from 'react';
import { 
  StyleSheet, 
  View, 
  FlatList, 
  ActivityIndicator,
  Text
} from 'react-native';
import { Listing } from '@/types';
import { ListingCard } from './ListingCard';
import { Colors } from '@/constants/colors';

interface ListingsGridProps {
  listings: Listing[];
  isLoading?: boolean;
  emptyMessage?: string;
  showFavoriteButton?: boolean;
  onRefresh?: () => void;
  refreshing?: boolean;
}

export const ListingsGrid: React.FC<ListingsGridProps> = ({
  listings,
  isLoading = false,
  emptyMessage = 'No listings found',
  showFavoriteButton = true,
  onRefresh,
  refreshing = false,
}) => {
  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (listings.length === 0) {
    return (
      <View style={styles.centered}>
        <Text style={styles.emptyText}>{emptyMessage}</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={listings}
      renderItem={({ item }) => (
        <ListingCard 
          listing={item} 
          showFavoriteButton={showFavoriteButton}
        />
      )}
      keyExtractor={item => item.id}
      numColumns={2}
      columnWrapperStyle={styles.row}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
      onRefresh={onRefresh}
      refreshing={refreshing}
      testID="listings-grid"
    />
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 80,
  },
  row: {
    justifyContent: 'space-between',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 16,
    color: Colors.textLight,
    textAlign: 'center',
  },
});