import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Alert } from 'react-native';
import { Search, Bell, BellOff, Trash2, Edit3 } from 'lucide-react-native';
import { SavedSearch } from '@/types';
import { Colors } from '@/constants/colors';

interface SavedSearchCardProps {
  savedSearch: SavedSearch;
  onPress: (savedSearch: SavedSearch) => void;
  onEdit: (savedSearch: SavedSearch) => void;
  onDelete: (savedSearchId: string) => void;
  onToggleNotifications: (savedSearchId: string, enabled: boolean) => void;
}

export const SavedSearchCard: React.FC<SavedSearchCardProps> = ({
  savedSearch,
  onPress,
  onEdit,
  onDelete,
  onToggleNotifications,
}) => {
  const handleDelete = () => {
    Alert.alert(
      'Delete Saved Search',
      `Are you sure you want to delete "${savedSearch.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => onDelete(savedSearch.id)
        }
      ]
    );
  };

  const getFilterSummary = () => {
    const filters = savedSearch.filters;
    const parts: string[] = [];

    if (filters.animalType) parts.push(filters.animalType);
    if (filters.breed) parts.push(filters.breed);
    if (filters.minPrice || filters.maxPrice) {
      const priceRange = `$${filters.minPrice || 0} - $${filters.maxPrice || '∞'}`;
      parts.push(priceRange);
    }
    if (filters.location) parts.push(filters.location);

    return parts.join(' • ') || 'All listings';
  };

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={() => onPress(savedSearch)}
      testID={`saved-search-${savedSearch.id}`}
    >
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Search size={20} color={Colors.primary} />
          <Text style={styles.name}>{savedSearch.name}</Text>
        </View>
        <View style={styles.actions}>
          <TouchableOpacity
            onPress={() => onToggleNotifications(
              savedSearch.id, 
              !savedSearch.notificationsEnabled
            )}
            style={styles.actionButton}
          >
            {savedSearch.notificationsEnabled ? (
              <Bell size={18} color={Colors.primary} />
            ) : (
              <BellOff size={18} color={Colors.textLight} />
            )}
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => onEdit(savedSearch)}
            style={styles.actionButton}
          >
            <Edit3 size={18} color={Colors.textLight} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleDelete}
            style={styles.actionButton}
          >
            <Trash2 size={18} color={Colors.error} />
          </TouchableOpacity>
        </View>
      </View>
      
      <Text style={styles.summary} numberOfLines={2}>
        {getFilterSummary()}
      </Text>
      
      <View style={styles.footer}>
        <Text style={styles.createdAt}>
          Created {new Date(savedSearch.createdAt).toLocaleDateString()}
        </Text>
        {savedSearch.notificationsEnabled && (
          <View style={styles.notificationBadge}>
            <Text style={styles.notificationText}>Notifications ON</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.white,
    padding: 16,
    marginBottom: 12,
    borderRadius: 12,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginLeft: 8,
    flex: 1,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    padding: 4,
  },
  summary: {
    fontSize: 14,
    color: Colors.textLight,
    marginBottom: 12,
    lineHeight: 20,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  createdAt: {
    fontSize: 12,
    color: Colors.textLight,
  },
  notificationBadge: {
    backgroundColor: Colors.success + '20',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  notificationText: {
    fontSize: 10,
    color: Colors.success,
    fontWeight: '600',
  },
});