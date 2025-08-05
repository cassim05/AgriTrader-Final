import React from 'react';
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
  User, 
  MapPin, 
  Phone, 
  Mail, 
  Plus, 
  ShieldCheck 
} from 'lucide-react-native';
import { useAuth } from '@/hooks/auth-store';
import { useListings } from '@/hooks/listings-store';
import { Colors } from '@/constants/colors';
import { Button } from '@/components/Button';
import { ListingCard } from '@/components/ListingCard';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuth();
  const { getUserListings } = useListings();
  
  const userListings = user ? getUserListings(user.id) : [];

  const navigateToLogin = () => {
    router.push('/auth/login');
  };

  const navigateToEditProfile = () => {
    router.push('/profile/edit' as any);
  };

  const navigateToCreateListing = () => {
    router.push('/listing/create' as any);
  };

  const navigateToAdminDashboard = () => {
    router.push('/admin/dashboard' as any);
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {
          text: 'Cancel',
          style: 'cancel'
        },
        {
          text: 'Logout',
          onPress: () => {
            logout();
            router.replace('/');
          }
        }
      ]
    );
  };

  if (!isAuthenticated) {
    return (
      <View style={styles.authContainer}>
        <Text style={styles.authTitle}>Your Profile</Text>
        <Text style={styles.authMessage}>
          Login or create an account to manage your listings and profile
        </Text>
        <Button 
          title="Login / Register" 
          onPress={navigateToLogin} 
          style={styles.authButton}
        />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View style={styles.profileIcon}>
          <User size={40} color={Colors.white} />
        </View>
        <Text style={styles.name}>{user?.name}</Text>
        
        <View style={styles.infoContainer}>
          {user?.location && (
            <View style={styles.infoItem}>
              <MapPin size={16} color={Colors.textLight} />
              <Text style={styles.infoText}>{user.location}</Text>
            </View>
          )}
          
          {user?.phone && (
            <View style={styles.infoItem}>
              <Phone size={16} color={Colors.textLight} />
              <Text style={styles.infoText}>{user.phone}</Text>
            </View>
          )}
          
          <View style={styles.infoItem}>
            <Mail size={16} color={Colors.textLight} />
            <Text style={styles.infoText}>{user?.email}</Text>
          </View>
        </View>
        
        <View style={styles.actions}>
          <Button 
            title="Edit Profile" 
            onPress={navigateToEditProfile} 
            variant="outline"
            size="small"
            style={styles.actionButton}
          />
          <Button 
            title="Logout" 
            onPress={handleLogout} 
            variant="outline"
            size="small"
            style={styles.actionButton}
          />
        </View>
      </View>
      
      {user?.role === 'admin' && (
        <TouchableOpacity 
          style={styles.adminButton} 
          onPress={navigateToAdminDashboard}
        >
          <ShieldCheck size={20} color={Colors.white} />
          <Text style={styles.adminButtonText}>Admin Dashboard</Text>
        </TouchableOpacity>
      )}
      
      <View style={styles.listingsSection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>My Listings</Text>
          <TouchableOpacity onPress={navigateToCreateListing}>
            <View style={styles.addButton}>
              <Plus size={16} color={Colors.primary} />
              <Text style={styles.addButtonText}>Add New</Text>
            </View>
          </TouchableOpacity>
        </View>
        
        {userListings.length === 0 ? (
          <View style={styles.emptyListings}>
            <Text style={styles.emptyTitle}>No Listings Yet</Text>
            <Text style={styles.emptyText}>
              Create your first listing to start selling
            </Text>
            <Button 
              title="Create Listing" 
              onPress={navigateToCreateListing} 
              style={styles.createButton}
            />
          </View>
        ) : (
          <View style={styles.listingsGrid}>
            {userListings.map(listing => (
              <ListingCard 
                key={listing.id} 
                listing={listing} 
                showFavoriteButton={false}
              />
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    backgroundColor: Colors.white,
    padding: 20,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  profileIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 8,
  },
  infoContainer: {
    width: '100%',
    marginBottom: 16,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 4,
  },
  infoText: {
    fontSize: 16,
    color: Colors.textLight,
    marginLeft: 8,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'center',
    width: '100%',
  },
  actionButton: {
    marginHorizontal: 8,
    minWidth: 120,
  },
  adminButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.accent,
    padding: 12,
    margin: 16,
    borderRadius: 8,
  },
  adminButtonText: {
    color: Colors.white,
    fontWeight: '600',
    fontSize: 16,
    marginLeft: 8,
  },
  listingsSection: {
    padding: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  addButtonText: {
    color: Colors.primary,
    fontWeight: '600',
    marginLeft: 4,
  },
  emptyListings: {
    backgroundColor: Colors.white,
    padding: 20,
    borderRadius: 8,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    color: Colors.textLight,
    textAlign: 'center',
    marginBottom: 16,
  },
  createButton: {
    width: '80%',
  },
  listingsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  authContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  authTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 12,
  },
  authMessage: {
    fontSize: 16,
    color: Colors.textLight,
    textAlign: 'center',
    marginBottom: 24,
  },
  authButton: {
    width: '80%',
  },
});