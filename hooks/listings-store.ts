import AsyncStorage from '@react-native-async-storage/async-storage';
import createContextHook from '@nkzw/create-context-hook';
import { useCallback, useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { Listing } from '@/types';
import { mockListings } from '@/mocks/listings';
const LISTINGS_KEY = 'agritrader-listings';
const FAVORITES_KEY = 'agritrader-favorites';

export const [ListingsContext, useListings] = createContextHook(() => {
  const [listings, setListings] = useState<Listing[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [filteredListings, setFilteredListings] = useState<Listing[]>([]);
  const [filters, setFilters] = useState({
    animalType: '',
    breed: '',
    minPrice: 0,
    maxPrice: 100000,
    location: '',
    searchTerm: ''
  });

  useEffect(() => {
    loadListings();
  }, []);



  useEffect(() => {
    applyFilters();
  }, [listings, filters]);

  const loadListings = async () => {
    try {
      setIsLoading(true);
      const storedListings = await AsyncStorage.getItem(LISTINGS_KEY);
      
      if (storedListings) {
        setListings(JSON.parse(storedListings));
      } else {
        // Initialize with mock data on first load
        setListings(mockListings);
        await AsyncStorage.setItem(LISTINGS_KEY, JSON.stringify(mockListings));
      }
    } catch (error) {
      console.error('Failed to load listings:', error);
      // Fallback to mock data if loading fails
      setListings(mockListings);
    } finally {
      setIsLoading(false);
    }
  };

  const loadFavorites = async (userId: string) => {
    try {
      const storedFavorites = await AsyncStorage.getItem(`${FAVORITES_KEY}-${userId}`);
      if (storedFavorites) {
        setFavorites(JSON.parse(storedFavorites));
      } else {
        setFavorites([]);
      }
    } catch (error) {
      console.error('Failed to load favorites:', error);
      setFavorites([]);
    }
  };

  const saveFavorites = async (userId: string, newFavorites: string[]) => {
    try {
      await AsyncStorage.setItem(`${FAVORITES_KEY}-${userId}`, JSON.stringify(newFavorites));
    } catch (error) {
      console.error('Failed to save favorites:', error);
    }
  };

  const applyFilters = () => {
    let filtered = [...listings];
    
    if (filters.animalType) {
      filtered = filtered.filter(listing => 
        listing.animalType.toLowerCase() === filters.animalType.toLowerCase()
      );
    }
    
    if (filters.breed) {
      filtered = filtered.filter(listing => 
        listing.breed.toLowerCase() === filters.breed.toLowerCase()
      );
    }
    
    filtered = filtered.filter(listing => 
      listing.price >= filters.minPrice && listing.price <= filters.maxPrice
    );
    
    if (filters.location) {
      filtered = filtered.filter(listing => 
        listing.location.toLowerCase().includes(filters.location.toLowerCase())
      );
    }
    
    if (filters.searchTerm) {
      const searchLower = filters.searchTerm.toLowerCase();
      filtered = filtered.filter(listing => 
        listing.title.toLowerCase().includes(searchLower) ||
        listing.description.toLowerCase().includes(searchLower) ||
        listing.animalType.toLowerCase().includes(searchLower) ||
        listing.breed.toLowerCase().includes(searchLower)
      );
    }
    
    setFilteredListings(filtered);
  };

  const updateFilters = useCallback((newFilters: Partial<typeof filters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters({
      animalType: '',
      breed: '',
      minPrice: 0,
      maxPrice: 100000,
      location: '',
      searchTerm: ''
    });
  }, []);

  const addListing = async (listing: Omit<Listing, 'id' | 'createdAt' | 'updatedAt' | 'sellerId' | 'sellerName' | 'status'>, user: { id: string; name: string }) => {
    try {
      const newListing: Listing = {
        ...listing,
        id: `listing_${Date.now()}`,
        sellerId: user.id,
        sellerName: user.name,
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      const updatedListings = [...listings, newListing];
      setListings(updatedListings);
      await AsyncStorage.setItem(LISTINGS_KEY, JSON.stringify(updatedListings));
      return true;
    } catch (error) {
      console.error('Add listing error:', error);
      Alert.alert('Error', 'Failed to create listing. Please try again.');
      return false;
    }
  };

  const updateListing = async (id: string, updates: Partial<Listing>, user?: { id: string; role?: string }) => {
    try {
      const index = listings.findIndex(listing => listing.id === id);
      if (index === -1) return false;
      
      // Ensure user owns the listing or is admin
      if (user && user.id !== listings[index].sellerId && user.role !== 'admin') {
        Alert.alert('Error', 'You do not have permission to edit this listing');
        return false;
      }
      
      const updatedListing = {
        ...listings[index],
        ...updates,
        updatedAt: new Date().toISOString()
      };
      
      const updatedListings = [...listings];
      updatedListings[index] = updatedListing;
      
      setListings(updatedListings);
      await AsyncStorage.setItem(LISTINGS_KEY, JSON.stringify(updatedListings));
      return true;
    } catch (error) {
      console.error('Update listing error:', error);
      Alert.alert('Error', 'Failed to update listing. Please try again.');
      return false;
    }
  };

  const deleteListing = async (id: string, user?: { id: string; role?: string }) => {
    try {
      const listing = listings.find(l => l.id === id);
      if (!listing) return false;
      
      // Ensure user owns the listing or is admin
      if (user && user.id !== listing.sellerId && user.role !== 'admin') {
        Alert.alert('Error', 'You do not have permission to delete this listing');
        return false;
      }
      
      const updatedListings = listings.filter(l => l.id !== id);
      setListings(updatedListings);
      await AsyncStorage.setItem(LISTINGS_KEY, JSON.stringify(updatedListings));
      return true;
    } catch (error) {
      console.error('Delete listing error:', error);
      Alert.alert('Error', 'Failed to delete listing. Please try again.');
      return false;
    }
  };

  const toggleFavorite = async (listingId: string, userId: string) => {
    try {
      let newFavorites: string[];
      
      if (favorites.includes(listingId)) {
        newFavorites = favorites.filter(id => id !== listingId);
      } else {
        newFavorites = [...favorites, listingId];
      }
      
      setFavorites(newFavorites);
      await saveFavorites(userId, newFavorites);
    } catch (error) {
      console.error('Toggle favorite error:', error);
    }
  };

  const getFavoriteListings = useCallback(() => {
    return listings.filter(listing => favorites.includes(listing.id));
  }, [listings, favorites]);

  const getUserListings = useCallback((userId: string) => {
    return listings.filter(listing => listing.sellerId === userId);
  }, [listings]);

  const isFavorite = useCallback((id: string) => favorites.includes(id), [favorites]);

  return {
    listings,
    filteredListings,
    favorites,
    isLoading,
    filters,
    updateFilters,
    resetFilters,
    addListing,
    updateListing,
    deleteListing,
    toggleFavorite,
    getFavoriteListings,
    getUserListings,
    isFavorite,
    loadFavorites
  };
});