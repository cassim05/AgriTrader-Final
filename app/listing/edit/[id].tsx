import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  ScrollView, 
  TouchableOpacity, 
  Image,
  Alert,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { X, Plus } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '@/hooks/auth-store';
import { useListings } from '@/hooks/listings-store';
import { Colors } from '@/constants/colors';
import { Input } from '@/components/Input';
import { Button } from '@/components/Button';
import { animalTypes, popularBreeds } from '@/mocks/listings';
import { Listing } from '@/types';

export default function EditListingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  const { listings, updateListing } = useListings();
  
  const [listing, setListing] = useState<Listing | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [animalType, setAnimalType] = useState('');
  const [breed, setBreed] = useState('');
  const [price, setPrice] = useState('');
  const [location, setLocation] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [status, setStatus] = useState<'active' | 'sold' | 'pending' | 'archived'>('active');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({
    title: '',
    description: '',
    animalType: '',
    breed: '',
    price: '',
    location: '',
    images: ''
  });

  useEffect(() => {
    if (id) {
      const foundListing = listings.find(l => l.id === id);
      if (foundListing) {
        setListing(foundListing);
        setTitle(foundListing.title);
        setDescription(foundListing.description);
        setAnimalType(foundListing.animalType);
        setBreed(foundListing.breed);
        setPrice(foundListing.price.toString());
        setLocation(foundListing.location);
        setImages(foundListing.images);
        setStatus(foundListing.status);
      } else {
        Alert.alert('Error', 'Listing not found');
        router.back();
      }
    }
  }, [id, listings, router]);

  // Check if user is authenticated and can edit this listing
  useEffect(() => {
    if (listing && isAuthenticated) {
      const isOwner = user?.id === listing.sellerId;
      const isAdmin = user?.role === 'admin';
      
      if (!isOwner && !isAdmin) {
        Alert.alert(
          'Permission Denied',
          'You do not have permission to edit this listing',
          [{ text: 'OK', onPress: () => router.back() }],
          { cancelable: false }
        );
      }
    }
  }, [listing, isAuthenticated, user, router]);

  const validateForm = () => {
    let isValid = true;
    const newErrors = {
      title: '',
      description: '',
      animalType: '',
      breed: '',
      price: '',
      location: '',
      images: ''
    };
    
    if (!title.trim()) {
      newErrors.title = 'Title is required';
      isValid = false;
    }
    
    if (!description.trim()) {
      newErrors.description = 'Description is required';
      isValid = false;
    }
    
    if (!animalType) {
      newErrors.animalType = 'Animal type is required';
      isValid = false;
    }
    
    if (!breed) {
      newErrors.breed = 'Breed is required';
      isValid = false;
    }
    
    if (!price) {
      newErrors.price = 'Price is required';
      isValid = false;
    } else if (isNaN(Number(price)) || Number(price) <= 0) {
      newErrors.price = 'Price must be a positive number';
      isValid = false;
    }
    
    if (!location.trim()) {
      newErrors.location = 'Location is required';
      isValid = false;
    }
    
    if (images.length === 0) {
      newErrors.images = 'At least one image is required';
      isValid = false;
    }
    
    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async () => {
    if (!validateForm() || !listing) return;
    
    setIsSubmitting(true);
    
    try {
      const success = await updateListing(listing.id, {
        title,
        description,
        animalType,
        breed,
        price: Number(price),
        images,
        location,
        status
      }, user ? { id: user.id, role: user.role } : undefined);
      
      if (success) {
        Alert.alert(
          'Success',
          'Your listing has been updated',
          [{ text: 'OK', onPress: () => router.back() }]
        );
      }
    } catch (error) {
      console.error('Update listing error:', error);
      Alert.alert('Error', 'Failed to update listing. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });
      
      if (!result.canceled && result.assets && result.assets.length > 0) {
        setImages([...images, result.assets[0].uri]);
        setErrors(prev => ({ ...prev, images: '' }));
      }
    } catch (error) {
      console.error('Image picker error:', error);
      Alert.alert('Error', 'Failed to pick image. Please try again.');
    }
  };

  const removeImage = (index: number) => {
    const newImages = [...images];
    newImages.splice(index, 1);
    setImages(newImages);
  };

  const getAvailableBreeds = () => {
    if (!animalType) return [];
    return popularBreeds[animalType] || [];
  };

  if (!listing) {
    return (
      <View style={styles.centered}>
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
    >
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.formContainer}>
          <Text style={styles.sectionTitle}>Listing Details</Text>
          
          <Input
            label="Title"
            placeholder="Enter a descriptive title"
            value={title}
            onChangeText={setTitle}
            error={errors.title}
          />
          
          <Input
            label="Description"
            placeholder="Describe your livestock in detail"
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
            style={styles.textArea}
            error={errors.description}
          />
          
          <Text style={styles.label}>Animal Type</Text>
          {errors.animalType ? (
            <Text style={styles.errorText}>{errors.animalType}</Text>
          ) : null}
          <View style={styles.optionsContainer}>
            {animalTypes.map((type) => (
              <TouchableOpacity
                key={type}
                style={[
                  styles.optionButton,
                  animalType === type && styles.selectedOption
                ]}
                onPress={() => {
                  setAnimalType(type);
                  setBreed('');
                  setErrors(prev => ({ ...prev, animalType: '' }));
                }}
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
          
          {animalType && (
            <>
              <Text style={styles.label}>Breed</Text>
              {errors.breed ? (
                <Text style={styles.errorText}>{errors.breed}</Text>
              ) : null}
              <View style={styles.optionsContainer}>
                {getAvailableBreeds().map((breedOption) => (
                  <TouchableOpacity
                    key={breedOption}
                    style={[
                      styles.optionButton,
                      breed === breedOption && styles.selectedOption
                    ]}
                    onPress={() => {
                      setBreed(breedOption);
                      setErrors(prev => ({ ...prev, breed: '' }));
                    }}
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
            </>
          )}
          
          <Input
            label="Price ($)"
            placeholder="Enter price"
            value={price}
            onChangeText={setPrice}
            keyboardType="numeric"
            error={errors.price}
          />
          
          <Input
            label="Location"
            placeholder="City, State"
            value={location}
            onChangeText={setLocation}
            error={errors.location}
          />
          
          <Text style={styles.label}>Status</Text>
          <View style={styles.optionsContainer}>
            {['active', 'sold', 'pending', 'archived'].map((statusOption) => (
              <TouchableOpacity
                key={statusOption}
                style={[
                  styles.optionButton,
                  status === statusOption && styles.selectedOption
                ]}
                onPress={() => setStatus(statusOption as any)}
              >
                <Text 
                  style={[
                    styles.optionText,
                    status === statusOption && styles.selectedOptionText
                  ]}
                >
                  {statusOption.charAt(0).toUpperCase() + statusOption.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          
          <Text style={styles.sectionTitle}>Images</Text>
          {errors.images ? (
            <Text style={styles.errorText}>{errors.images}</Text>
          ) : null}
          
          <View style={styles.imagesContainer}>
            {images.map((image, index) => (
              <View key={index} style={styles.imageWrapper}>
                <Image source={{ uri: image }} style={styles.image} />
                <TouchableOpacity 
                  style={styles.removeButton}
                  onPress={() => removeImage(index)}
                >
                  <X size={16} color={Colors.white} />
                </TouchableOpacity>
              </View>
            ))}
            
            <TouchableOpacity 
              style={styles.addImageButton}
              onPress={pickImage}
            >
              <Plus size={24} color={Colors.primary} />
              <Text style={styles.addImageText}>Add Image</Text>
            </TouchableOpacity>
          </View>
          
          <Button
            title="Update Listing"
            onPress={handleSubmit}
            loading={isSubmitting}
            style={styles.submitButton}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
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
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 40,
  },
  formContainer: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 16,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 16,
    marginTop: 8,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  label: {
    fontSize: 16,
    marginBottom: 8,
    fontWeight: '500',
    color: Colors.text,
  },
  errorText: {
    color: Colors.error,
    fontSize: 14,
    marginBottom: 8,
  },
  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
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
  imagesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  imageWrapper: {
    width: 100,
    height: 100,
    margin: 4,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
  },
  removeButton: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 12,
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addImageButton: {
    width: 100,
    height: 100,
    borderWidth: 1,
    borderColor: Colors.divider,
    borderStyle: 'dashed',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    margin: 4,
  },
  addImageText: {
    color: Colors.primary,
    marginTop: 4,
    fontSize: 12,
  },
  submitButton: {
    marginTop: 16,
  },
});