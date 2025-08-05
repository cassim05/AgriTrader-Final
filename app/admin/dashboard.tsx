import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  ScrollView, 
  TouchableOpacity, 
  Alert 
} from 'react-native';
import { useRouter } from 'expo-router';
import { 
  Users, 
  ClipboardList, 
  Flag, 
  ChevronRight, 
  Eye, 
  Trash2,
  Shield
} from 'lucide-react-native';
import { useAuth } from '@/hooks/auth-store';
import { useListings } from '@/hooks/listings-store';
import { Colors } from '@/constants/colors';
import { mockUsers } from '@/mocks/users';
import { AdminEscrowDashboard } from '@/components/AdminEscrowDashboard';

export default function AdminDashboardScreen() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  const { listings, deleteListing } = useListings();
  
  const [activeTab, setActiveTab] = useState<'listings' | 'users' | 'flagged' | 'escrow'>('listings');
  
  useEffect(() => {
    // Check if user is admin
    if (!isAuthenticated || user?.role !== 'admin') {
      Alert.alert(
        'Access Denied',
        'You do not have permission to access the admin dashboard',
        [{ text: 'OK', onPress: () => router.replace('/') }],
        { cancelable: false }
      );
    }
  }, [isAuthenticated, user, router]);

  const handleViewListing = (id: string) => {
    router.push(`/listing/${id}` as any);
  };

  const handleDeleteListing = (id: string) => {
    Alert.alert(
      'Delete Listing',
      'Are you sure you want to delete this listing? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            await deleteListing(id);
          }
        }
      ]
    );
  };

  const renderListings = () => {
    return (
      <View style={styles.tabContent}>
        <Text style={styles.tabTitle}>All Listings ({listings.length})</Text>
        {listings.map(listing => (
          <View key={listing.id} style={styles.listItem}>
            <View style={styles.listItemContent}>
              <Text style={styles.listItemTitle} numberOfLines={1}>
                {listing.title}
              </Text>
              <Text style={styles.listItemSubtitle}>
                {listing.animalType} • ${listing.price} • {listing.location}
              </Text>
              <Text style={styles.listItemStatus}>
                Status: <Text style={getStatusStyle(listing.status)}>
                  {listing.status.toUpperCase()}
                </Text>
              </Text>
            </View>
            <View style={styles.listItemActions}>
              <TouchableOpacity 
                style={styles.actionIcon} 
                onPress={() => handleViewListing(listing.id)}
              >
                <Eye size={20} color={Colors.primary} />
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.actionIcon} 
                onPress={() => handleDeleteListing(listing.id)}
              >
                <Trash2 size={20} color={Colors.error} />
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </View>
    );
  };

  const renderUsers = () => {
    return (
      <View style={styles.tabContent}>
        <Text style={styles.tabTitle}>All Users ({mockUsers.length})</Text>
        {mockUsers.map(user => (
          <View key={user.id} style={styles.listItem}>
            <View style={styles.listItemContent}>
              <Text style={styles.listItemTitle}>
                {user.name}
              </Text>
              <Text style={styles.listItemSubtitle}>
                {user.email}
              </Text>
              <Text style={styles.listItemStatus}>
                Role: <Text style={user.role === 'admin' ? styles.adminRole : styles.userRole}>
                  {user.role.toUpperCase()}
                </Text>
              </Text>
            </View>
            <ChevronRight size={20} color={Colors.textLight} />
          </View>
        ))}
      </View>
    );
  };

  const renderFlagged = () => {
    // In a real app, this would show flagged content
    return (
      <View style={styles.tabContent}>
        <Text style={styles.tabTitle}>Flagged Content</Text>
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateText}>
            No flagged content to review
          </Text>
        </View>
      </View>
    );
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'active':
        return styles.activeStatus;
      case 'sold':
        return styles.soldStatus;
      case 'pending':
        return styles.pendingStatus;
      default:
        return styles.archivedStatus;
    }
  };

  if (!isAuthenticated || user?.role !== 'admin') {
    return (
      <View style={styles.centered}>
        <Text>Checking permissions...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.tabs}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'listings' && styles.activeTab]} 
          onPress={() => setActiveTab('listings')}
        >
          <ClipboardList 
            size={20} 
            color={activeTab === 'listings' ? Colors.primary : Colors.textLight} 
          />
          <Text 
            style={[
              styles.tabText, 
              activeTab === 'listings' && styles.activeTabText
            ]}
          >
            Listings
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'users' && styles.activeTab]} 
          onPress={() => setActiveTab('users')}
        >
          <Users 
            size={20} 
            color={activeTab === 'users' ? Colors.primary : Colors.textLight} 
          />
          <Text 
            style={[
              styles.tabText, 
              activeTab === 'users' && styles.activeTabText
            ]}
          >
            Users
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'flagged' && styles.activeTab]} 
          onPress={() => setActiveTab('flagged')}
        >
          <Flag 
            size={20} 
            color={activeTab === 'flagged' ? Colors.primary : Colors.textLight} 
          />
          <Text 
            style={[
              styles.tabText, 
              activeTab === 'flagged' && styles.activeTabText
            ]}
          >
            Flagged
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'escrow' && styles.activeTab]} 
          onPress={() => setActiveTab('escrow')}
        >
          <Shield 
            size={20} 
            color={activeTab === 'escrow' ? Colors.primary : Colors.textLight} 
          />
          <Text 
            style={[
              styles.tabText, 
              activeTab === 'escrow' && styles.activeTabText
            ]}
          >
            Escrow
          </Text>
        </TouchableOpacity>
      </View>
      
      {activeTab === 'escrow' ? (
        <AdminEscrowDashboard />
      ) : (
        <ScrollView style={styles.content}>
          {activeTab === 'listings' && renderListings()}
          {activeTab === 'users' && renderUsers()}
          {activeTab === 'flagged' && renderFlagged()}
        </ScrollView>
      )}
    </View>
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
  tabs: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: Colors.primary,
  },
  tabText: {
    marginLeft: 4,
    color: Colors.textLight,
    fontWeight: '500',
  },
  activeTabText: {
    color: Colors.primary,
  },
  content: {
    flex: 1,
  },
  tabContent: {
    padding: 16,
  },
  tabTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    color: Colors.text,
  },
  listItem: {
    backgroundColor: Colors.white,
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  listItemContent: {
    flex: 1,
  },
  listItemTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 4,
  },
  listItemSubtitle: {
    fontSize: 14,
    color: Colors.textLight,
    marginBottom: 4,
  },
  listItemStatus: {
    fontSize: 14,
    color: Colors.text,
  },
  listItemActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionIcon: {
    padding: 8,
  },
  activeStatus: {
    color: Colors.success,
    fontWeight: '600',
  },
  soldStatus: {
    color: Colors.error,
    fontWeight: '600',
  },
  pendingStatus: {
    color: Colors.warning,
    fontWeight: '600',
  },
  archivedStatus: {
    color: Colors.textLight,
    fontWeight: '600',
  },
  adminRole: {
    color: Colors.accent,
    fontWeight: '600',
  },
  userRole: {
    color: Colors.info,
    fontWeight: '600',
  },
  emptyState: {
    backgroundColor: Colors.white,
    borderRadius: 8,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyStateText: {
    fontSize: 16,
    color: Colors.textLight,
  },
});