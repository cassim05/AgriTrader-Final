import React, { useState } from 'react';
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
import { useRouter } from 'expo-router';
import { Camera, X, Plus } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '@/hooks/auth-store';
import { useListings } from '@/hooks/listings-store';
import { Colors } from '@/constants/colors';
import { Input } from '@/components/Input';
import { Button } from '@/components/Button';
import { animalTypes, popularBreeds } from '@/mocks/listings';

export default function CreateListingScreen() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  const { addListing } = useListings();
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [animalType, setAnimalType] = useState('');
  const [breed, setBreed] = useState('');
  const [price, setPrice] = useState('');
  const [location, setLocation] = useState(user?.location || '');
  const [images, setImages] = useState<string[]>([]);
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

  // Check if user is authenticated
  if (!isAuthenticated) {
    Alert.alert(
      'Login Required',
      'You need to login to create a listing',
      [
        { 
          text: 'Login', 
          onPress: () => router.replace('/auth/login') 
        },
        { 
          text: 'Cancel', 
          onPress: () => router.back(),
          style: 'cancel' 
        }
      ],
      { cancelable: false }
    );
  }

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
    if (!validateForm()) return;
    
    setIsSubmitting(true);
    
    try {
      if (!user) {
        Alert.alert('Error', 'You must be logged in to create a listing');
        return;
      }
      
      const success = await addListing({
        title,
        description,
        animalType,
        breed,
        price: Number(price),
        images,
        location
      }, user);
      
      if (success) {
        Alert.alert(
          'Success',
          'Your listing has been created',
          [{ text: 'OK', onPress: () => router.replace('/') }]
        );
      }
    } catch (error) {
      console.error('Create listing error:', error);
      Alert.alert('Error', 'Failed to create listing. Please try again.');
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
            placeholder="Describe your animal in detail"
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
            title="Create Listing"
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