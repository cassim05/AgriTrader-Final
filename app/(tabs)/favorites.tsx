import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/hooks/auth-store';
import { useListings } from '@/hooks/listings-store';
import { ListingsGrid } from '@/components/ListingsGrid';
import { Button } from '@/components/Button';
import { Colors } from '@/constants/colors';

export default function FavoritesScreen() {
  const router = useRouter();
  const { isAuthenticated, user } = useAuth();
  const { getFavoriteListings, isLoading, loadFavorites } = useListings();
  const [refreshing, setRefreshing] = useState(false);
  
  useEffect(() => {
    if (user) {
      loadFavorites(user.id);
    }
  }, [user, loadFavorites]);
  
  const favoriteListings = getFavoriteListings();

  const handleRefresh = async () => {
    setRefreshing(true);
    // Simulate refresh delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    setRefreshing(false);
  };

  const navigateToLogin = () => {
    router.push('/auth/login');
  };

  if (!isAuthenticated) {
    return (
      <View style={styles.authContainer}>
        <Text style={styles.authTitle}>Save Your Favorites</Text>
        <Text style={styles.authMessage}>
          Login or create an account to save and view your favorite listings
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
    <View style={styles.container}>
      <ListingsGrid
        listings={favoriteListings}
        isLoading={isLoading}
        emptyMessage="You haven't saved any favorites yet"
        onRefresh={handleRefresh}
        refreshing={refreshing}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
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