import React, { useState, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { useListings } from '@/hooks/listings-store';
import { SearchBar } from '@/components/SearchBar';
import { ListingsGrid } from '@/components/ListingsGrid';
import { FilterModal } from '@/components/FilterModal';

export default function SearchScreen() {
  const { 
    filteredListings, 
    isLoading, 
    filters, 
    updateFilters 
  } = useListings();
  
  const [searchTerm, setSearchTerm] = useState(filters.searchTerm);
  const [isFilterModalVisible, setIsFilterModalVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    // Update search term when filters change
    setSearchTerm(filters.searchTerm);
  }, [filters.searchTerm]);

  const handleSearch = (text: string) => {
    setSearchTerm(text);
    updateFilters({ searchTerm: text });
  };

  const handleFilterPress = () => {
    setIsFilterModalVisible(true);
  };

  const handleApplyFilters = (newFilters: {
    animalType: string;
    breed: string;
    minPrice: number;
    maxPrice: number;
    location: string;
  }) => {
    updateFilters(newFilters);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    // Simulate refresh delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    setRefreshing(false);
  };

  return (
    <View style={styles.container}>
      <SearchBar
        value={searchTerm}
        onChangeText={handleSearch}
        onFilterPress={handleFilterPress}
      />
      
      <ListingsGrid
        listings={filteredListings}
        isLoading={isLoading}
        emptyMessage="No listings match your search criteria"
        onRefresh={handleRefresh}
        refreshing={refreshing}
      />
      
      <FilterModal
        visible={isFilterModalVisible}
        onClose={() => setIsFilterModalVisible(false)}
        onApply={handleApplyFilters}
        currentFilters={filters}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});