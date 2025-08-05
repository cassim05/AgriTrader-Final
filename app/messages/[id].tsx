import React, { useState, useEffect, useRef } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  FlatList, 
  TextInput, 
  TouchableOpacity, 
  KeyboardAvoidingView, 
  Platform,
  Alert
} from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Send } from 'lucide-react-native';
import { useAuth } from '@/hooks/auth-store';
import { useMessages } from '@/hooks/messages-store';
import { useOffers } from '@/hooks/offers-store';
import { useListings } from '@/hooks/listings-store';
import { Colors } from '@/constants/colors';
import { ChatBubble } from '@/components/ChatBubble';
import { OffersModal } from '@/components/OffersModal';

export default function ConversationScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const { 
    conversations, 
    getConversationMessages, 
    sendMessage, 
    markConversationAsRead 
  } = useMessages();
  const { getOffersForListing, respondToOffer, withdrawOffer } = useOffers();
  const { listings } = useListings();
  
  const [conversation, setConversation] = useState(
    conversations.find(c => c.id === id)
  );
  const [messages, setMessages] = useState(
    conversation ? getConversationMessages(conversation.id) : []
  );
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [showOffersModal, setShowOffersModal] = useState(false);
  const [selectedOfferId, setSelectedOfferId] = useState<string | null>(null);
  
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    if (!conversation && id) {
      const found = conversations.find(c => c.id === id);
      if (found) {
        setConversation(found);
        setMessages(getConversationMessages(found.id));
      } else {
        // Conversation not found, navigate back
        Alert.alert('Error', 'Conversation not found');
        router.back();
      }
    }
  }, [id, conversations]);

  useEffect(() => {
    if (conversation) {
      // Mark conversation as read when opened
      markConversationAsRead(conversation.id);
      
      // Set the title of the screen to the listing title
      if (conversation.listingTitle) {
        // This will be handled by the Stack.Screen component below
      }
    }
  }, [conversation]);

  useEffect(() => {
    // Update messages when conversation changes
    if (conversation) {
      setMessages(getConversationMessages(conversation.id));
    }
  }, [conversation, getConversationMessages]);

  const handleSend = async () => {
    if (!newMessage.trim() || !conversation || !user) return;
    
    setSending(true);
    
    try {
      // Find the other participant (not the current user)
      const receiverId = conversation.participants.find(p => p !== user.id);
      
      if (!receiverId) {
        Alert.alert('Error', 'Could not determine message recipient');
        return;
      }
      
      const success = await sendMessage(
        receiverId,
        conversation.listingId,
        newMessage.trim()
      );
      
      if (success) {
        setNewMessage('');
        // Update messages
        if (conversation) {
          setMessages(getConversationMessages(conversation.id));
        }
        
        // Scroll to bottom
        setTimeout(() => {
          flatListRef.current?.scrollToEnd({ animated: true });
        }, 100);
      }
    } catch (error) {
      console.error('Send message error:', error);
      Alert.alert('Error', 'Failed to send message. Please try again.');
    } finally {
      setSending(false);
    }
  };

  const handleOfferPress = (offerId: string) => {
    setSelectedOfferId(offerId);
    setShowOffersModal(true);
  };

  const handleCloseOffersModal = () => {
    setShowOffersModal(false);
    setSelectedOfferId(null);
    // Refresh messages to show any new offer status updates
    if (conversation) {
      setMessages(getConversationMessages(conversation.id));
    }
  };

  if (!conversation) {
    return (
      <View style={styles.centered}>
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <>
      <Stack.Screen 
        options={{ 
          title: conversation.listingTitle || 'Conversation',
          headerTitleStyle: {
            fontSize: 16,
          }
        }} 
      />
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={({ item }) => (
            <ChatBubble 
              message={item} 
              onOfferPress={handleOfferPress}
            />
          )}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.messagesContainer}
          onLayout={() => flatListRef.current?.scrollToEnd({ animated: false })}
        />
        
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Type a message..."
            value={newMessage}
            onChangeText={setNewMessage}
            multiline
            maxLength={500}
          />
          <TouchableOpacity 
            style={[
              styles.sendButton,
              (!newMessage.trim() || sending) && styles.sendButtonDisabled
            ]} 
            onPress={handleSend}
            disabled={!newMessage.trim() || sending}
          >
            <Send size={20} color={Colors.white} />
          </TouchableOpacity>
        </View>
        
        {conversation && showOffersModal && (() => {
          const listing = listings.find(l => l.id === conversation.listingId);
          if (!listing) {
            console.warn('Listing not found for conversation:', conversation.listingId);
            return null;
          }
          
          return (
            <OffersModal
              visible={showOffersModal}
              onClose={handleCloseOffersModal}
              listing={listing}
              offers={getOffersForListing(conversation.listingId)}
              onRespondToOffer={async (offerId, response, counterAmount, counterMessage) => {
                const success = await respondToOffer(offerId, response, counterAmount, counterMessage);
                if (success) {
                  // Refresh messages to show offer status updates
                  setMessages(getConversationMessages(conversation.id));
                }
                return success;
              }}
              userRole={user?.id === listing.sellerId ? 'seller' : 'buyer'}
              onWithdrawOffer={async (offerId) => {
                const success = await withdrawOffer(offerId, user?.id || '');
                if (success) {
                  // Refresh messages to show offer status updates
                  setMessages(getConversationMessages(conversation.id));
                }
                return success;
              }}
            />
          );
        })()}
      </KeyboardAvoidingView>
    </>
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
  messagesContainer: {
    padding: 16,
    paddingBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 8,
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
    alignItems: 'center',
  },
  input: {
    flex: 1,
    backgroundColor: Colors.background,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    maxHeight: 100,
    fontSize: 16,
  },
  sendButton: {
    backgroundColor: Colors.primary,
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  sendButtonDisabled: {
    backgroundColor: Colors.divider,
  },
});