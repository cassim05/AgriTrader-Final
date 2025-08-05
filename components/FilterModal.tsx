import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  Modal, 
  TouchableOpacity, 
  ScrollView,
  Platform
} from 'react-native';
import { X } from 'lucide-react-native';
import { Colors } from '@/constants/colors';
import { Button } from './Button';
import { Input } from './Input';
import { animalTypes, popularBreeds } from '@/mocks/listings';

interface FilterModalProps {
  visible: boolean;
  onClose: () => void;
  onApply: (filters: {
    animalType: string;
    breed: string;
    minPrice: number;
    maxPrice: number;
    location: string;
  }) => void;
  currentFilters: {
    animalType: string;
    breed: string;
    minPrice: number;
    maxPrice: number;
    location: string;
  };
}

export const FilterModal: React.FC<FilterModalProps> = ({
  visible,
  onClose,
  onApply,
  currentFilters
}) => {
  const [animalType, setAnimalType] = useState(currentFilters.animalType);
  const [breed, setBreed] = useState(currentFilters.breed);
  const [minPrice, setMinPrice] = useState(currentFilters.minPrice.toString());
  const [maxPrice, setMaxPrice] = useState(currentFilters.maxPrice.toString());
  const [location, setLocation] = useState(currentFilters.location);
  const [availableBreeds, setAvailableBreeds] = useState<string[]>([]);

  useEffect(() => {
    if (animalType && popularBreeds[animalType]) {
      setAvailableBreeds(popularBreeds[animalType]);
      if (!popularBreeds[animalType].includes(breed)) {
        setBreed('');
      }
    } else {
      setAvailableBreeds([]);
      setBreed('');
    }
  }, [animalType]);

  useEffect(() => {
    setAnimalType(currentFilters.animalType);
    setBreed(currentFilters.breed);
    setMinPrice(currentFilters.minPrice.toString());
    setMaxPrice(currentFilters.maxPrice.toString());
    setLocation(currentFilters.location);
  }, [currentFilters, visible]);

  const handleApply = () => {
    onApply({
      animalType,
      breed,
      minPrice: Number(minPrice) || 0,
      maxPrice: Number(maxPrice) || 100000,
      location
    });
    onClose();
  };

  const handleReset = () => {
    setAnimalType('');
    setBreed('');
    setMinPrice('0');
    setMaxPrice('100000');
    setLocation('');
    
    onApply({
      animalType: '',
      breed: '',
      minPrice: 0,
      maxPrice: 100000,
      location: ''
    });
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <View style={styles.header}>
            <Text style={styles.title}>Filter Listings</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <X size={24} color={Colors.text} />
            </TouchableOpacity>
          </View>
          
          <ScrollView showsVerticalScrollIndicator={false} style={styles.scrollView}>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Animal Type</Text>
              <View style={styles.optionsContainer}>
                {animalTypes.map((type) => (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.optionButton,
                      animalType === type && styles.selectedOption
                    ]}
                    onPress={() => setAnimalType(type)}
                  >
                    <Text 
                      style={[
                        styles.optionText,
                        animalType === type && styles.selectedOptionText
                      ]}
                    >
                      {type}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            
            {animalType && availableBreeds.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Breed</Text>
                <View style={styles.optionsContainer}>
                  {availableBreeds.map((breedOption) => (
                    <TouchableOpacity
                      key={breedOption}
                      style={[
                        styles.optionButton,
                        breed === breedOption && styles.selectedOption
                      ]}
                      onPress={() => setBreed(breedOption)}
                    >
                      <Text 
                        style={[
                          styles.optionText,
                          breed === breedOption && styles.selectedOptionText
                        ]}
                      >
                        {breedOption}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}
            
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Price Range</Text>
              <View style={styles.priceContainer}>
                <Input
                  placeholder="Min"
                  value={minPrice}
                  onChangeText={setMinPrice}
                  keyboardType="numeric"
                  containerStyle={styles.priceInput}
                />
                <Text style={styles.priceSeparator}>to</Text>
                <Input
                  placeholder="Max"
                  value={maxPrice}
                  onChangeText={setMaxPrice}
                  keyboardType="numeric"
                  containerStyle={styles.priceInput}
                />
              </View>
            </View>
            
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Location</Text>
              <Input
                placeholder="Enter city, state, or zip"
                value={location}
                onChangeText={setLocation}
              />
            </View>
          </ScrollView>
          
          <View style={styles.buttonContainer}>
            <Button 
              title="Reset" 
              onPress={handleReset} 
              variant="outline"
              style={styles.resetButton}
            />
            <Button 
              title="Apply Filters" 
              onPress={handleApply}
              style={styles.applyButton}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingBottom: Platform.OS === 'ios' ? 40 : 20,
    maxHeight: '90%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text,
  },
  closeButton: {
    padding: 4,
  },
  scrollView: {
    marginTop: 16,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
    color: Colors.text,
  },
  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -4,
  },
  optionButton: {
    backgroundColor: Colors.background,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    margin: 4,
    borderWidth: 1,
    borderColor: Colors.divider,
  },
  selectedOption: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  optionText: {
    color: Colors.text,
    fontSize: 14,
  },
  selectedOptionText: {
    color: Colors.white,
    fontWeight: '500',
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  priceInput: {
    flex: 1,
    marginBottom: 0,
  },
  priceSeparator: {
    marginHorizontal: 10,
    color: Colors.text,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  resetButton: {
    flex: 1,
    marginRight: 8,
  },
  applyButton: {
    flex: 2,
    marginLeft: 8,
  },
});