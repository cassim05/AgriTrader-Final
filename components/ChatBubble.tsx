import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { Message } from '@/types';
import { Colors } from '@/constants/colors';
import { useAuth } from '@/hooks/auth-store';
import { Info, DollarSign } from 'lucide-react-native';

interface ChatBubbleProps {
  message: Message;
  onOfferPress?: (offerId: string) => void;
}

export const ChatBubble: React.FC<ChatBubbleProps> = ({ message, onOfferPress }) => {
  const { user } = useAuth();
  const isCurrentUser = user?.id === message.senderId;
  const isSystemMessage = message.type === 'system' || message.type === 'offer';
  const isOfferMessage = message.type === 'offer';
  
  // Format timestamp to a readable format
  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const handleOfferPress = () => {
    if (isOfferMessage && message.metadata?.offerId && onOfferPress) {
      onOfferPress(message.metadata.offerId);
    }
  };

  if (isSystemMessage) {
    return (
      <View style={styles.systemContainer}>
        <View style={[
          styles.systemBubble,
          isOfferMessage && styles.offerBubble
        ]}>
          <View style={styles.systemHeader}>
            {isOfferMessage ? (
              <DollarSign size={16} color={Colors.primary} />
            ) : (
              <Info size={16} color={Colors.textLight} />
            )}
            <Text style={[
              styles.systemMessage,
              isOfferMessage && styles.offerMessage
            ]}>
              {message.content}
            </Text>
          </View>
          
          {isOfferMessage && message.metadata?.actionRequired && onOfferPress && (
            <TouchableOpacity 
              style={styles.offerActionButton}
              onPress={handleOfferPress}
            >
              <Text style={styles.offerActionText}>View Offer Details</Text>
            </TouchableOpacity>
          )}
        </View>
        <Text style={styles.systemTimestamp}>
          {formatTime(message.timestamp)}
        </Text>
      </View>
    );
  }

  return (
    <View style={[
      styles.container,
      isCurrentUser ? styles.currentUserContainer : styles.otherUserContainer
    ]}>
      <View style={[
        styles.bubble,
        isCurrentUser ? styles.currentUserBubble : styles.otherUserBubble
      ]}>
        <Text style={[
          styles.message,
          isCurrentUser ? styles.currentUserMessage : styles.otherUserMessage
        ]}>
          {message.content}
        </Text>
      </View>
      <Text style={styles.timestamp}>
        {formatTime(message.timestamp)}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 4,
    maxWidth: '80%',
  },
  currentUserContainer: {
    alignSelf: 'flex-end',
    alignItems: 'flex-end',
  },
  otherUserContainer: {
    alignSelf: 'flex-start',
    alignItems: 'flex-start',
  },
  bubble: {
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  currentUserBubble: {
    backgroundColor: Colors.primary,
  },
  otherUserBubble: {
    backgroundColor: Colors.background,
  },
  message: {
    fontSize: 16,
  },
  currentUserMessage: {
    color: Colors.white,
  },
  otherUserMessage: {
    color: Colors.text,
  },
  timestamp: {
    fontSize: 12,
    color: Colors.textLight,
    marginTop: 4,
  },
  systemContainer: {
    marginVertical: 8,
    alignSelf: 'center',
    maxWidth: '90%',
  },
  systemBubble: {
    backgroundColor: Colors.divider,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: Colors.divider,
  },
  offerBubble: {
    backgroundColor: Colors.primaryLight,
    borderColor: Colors.primary,
  },
  systemHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  systemMessage: {
    fontSize: 14,
    color: Colors.textLight,
    fontStyle: 'italic',
    marginLeft: 8,
    flex: 1,
    lineHeight: 20,
  },
  offerMessage: {
    color: Colors.text,
    fontStyle: 'normal',
    fontWeight: '500',
  },
  systemTimestamp: {
    fontSize: 11,
    color: Colors.textLight,
    textAlign: 'center',
    marginTop: 4,
  },
  offerActionButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    marginTop: 8,
    alignSelf: 'flex-start',
  },
  offerActionText: {
    color: Colors.white,
    fontSize: 12,
    fontWeight: '600',
  },
});