import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Plus } from 'lucide-react-native';
import { useAuth } from '@/hooks/auth-store';
import { useListings } from '@/hooks/listings-store';
import { Colors } from '@/constants/colors';
import { ListingCard } from '@/components/ListingCard';
import { Button } from '@/components/Button';
import { animalTypes } from '@/mocks/listings';

export default function HomeScreen() {
  const router = useRouter();
  const { isAuthenticated, user } = useAuth();
  const { listings, updateFilters, resetFilters } = useListings();
  const [showAdmin, setShowAdmin] = useState(false);

  useEffect(() => {
    // Reset filters when entering home screen
    resetFilters();
  }, [resetFilters]);

  const navigateToLogin = () => {
    router.push('/auth/login');
  };

  const navigateToCreateListing = () => {
    router.push('/listing/create' as any);
  };

  const navigateToSearch = (animalType: string) => {
    updateFilters({ animalType });
    router.push('/(tabs)/search');
  };

  const recentListings = [...listings]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 4);

  return (
    <ScrollView 
      style={styles.container} 
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <TouchableOpacity onLongPress={() => setShowAdmin(true)} activeOpacity={1}>
          <Text style={styles.welcomeText}>
            Welcome{user ? `, ${user.name.split(' ')[0]}` : ''}!
          </Text>
        </TouchableOpacity>
        <Text style={styles.subtitle}>
          Find and trade pets, livestock, and exotic animals with trusted sellers
        </Text>
      </View>

      {!isAuthenticated && (
        <View style={styles.authPrompt}>
          <Text style={styles.authText}>
            Sign in to create listings and contact sellers
          </Text>
          <Button 
            title="Login / Register" 
            onPress={navigateToLogin} 
            style={styles.authButton}
          />
          {showAdmin && (
            <Button 
              title="🔐 Admin Login" 
              onPress={() => router.push('/admin/login')} 
              style={[styles.authButton, { marginTop: 10, backgroundColor: '#ff6b6b' }]}
            />
          )}
        </View>
      )}

      <View style={styles.categoriesSection}>
        <Text style={styles.sectionTitle}>Browse by Animal Type</Text>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesContainer}
        >
          {animalTypes.map((type) => (
            <TouchableOpacity 
              key={type} 
              style={styles.categoryItem}
              onPress={() => navigateToSearch(type)}
            >
              <View style={styles.categoryIcon}>
                <Text style={styles.categoryEmoji}>
                  {getAnimalEmoji(type)}
                </Text>
              </View>
              <Text style={styles.categoryText}>{type}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <View style={styles.recentSection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Listings</Text>
          <TouchableOpacity onPress={() => router.push('/(tabs)/search')}>
            <Text style={styles.viewAllText}>View All</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.recentListings}>
          {recentListings.map((listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </View>
      </View>

      {isAuthenticated && (
        <TouchableOpacity 
          style={styles.fab} 
          onPress={navigateToCreateListing}
          testID="create-listing-button"
        >
          <Plus size={24} color={Colors.white} />
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

// Helper function to get emoji for animal type
function getAnimalEmoji(animalType: string): string {
  switch (animalType) {
    case 'Dog':
      return '🐕';
    case 'Cat':
      return '🐱';
    case 'Bird':
      return '🦜';
    case 'Reptile':
      return '🦎';
    case 'Fish':
      return '🐠';
    case 'Exotic':
      return '🦔';
    case 'Cattle':
      return '🐄';
    case 'Sheep':
      return '🐑';
    case 'Goat':
      return '🐐';
    case 'Pig':
      return '🐖';
    case 'Poultry':
      return '🐓';
    case 'Horse':
      return '🐎';
    case 'Rabbit':
      return '🐇';
    case 'Other':
      return '🦙';
    default:
      return '🐾';
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  contentContainer: {
    paddingBottom: 80,
  },
  header: {
    backgroundColor: Colors.primary,
    padding: 20,
    paddingTop: 40,
    paddingBottom: 30,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.white,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.white,
    opacity: 0.9,
  },
  authPrompt: {
    backgroundColor: Colors.white,
    margin: 16,
    padding: 16,
    borderRadius: 12,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  authText: {
    fontSize: 16,
    color: Colors.text,
    marginBottom: 12,
    textAlign: 'center',
  },
  authButton: {
    marginTop: 8,
  },
  categoriesSection: {
    marginTop: 24,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 16,
  },
  categoriesContainer: {
    paddingRight: 16,
  },
  categoryItem: {
    alignItems: 'center',
    marginRight: 16,
    width: 80,
  },
  categoryIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryEmoji: {
    fontSize: 30,
  },
  categoryText: {
    fontSize: 14,
    color: Colors.text,
    textAlign: 'center',
  },
  recentSection: {
    marginTop: 32,
    paddingHorizontal: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  viewAllText: {
    color: Colors.primary,
    fontWeight: '600',
  },
  recentListings: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  fab: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    backgroundColor: Colors.primary,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 5,
  },
});