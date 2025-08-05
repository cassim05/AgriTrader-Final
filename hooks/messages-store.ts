import AsyncStorage from '@react-native-async-storage/async-storage';
import createContextHook from '@nkzw/create-context-hook';
import { useCallback, useEffect, useState } from 'react';
import { Conversation, Message } from '@/types';
import { mockConversations, mockMessages } from '@/mocks/messages';
import { useAuth } from './auth-store';

const MESSAGES_KEY = 'agritrader-messages';
const CONVERSATIONS_KEY = 'agritrader-conversations';

export const [MessagesContext, useMessages] = createContextHook(() => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    loadMessages();
    loadConversations();
  }, []);

  const loadMessages = async () => {
    try {
      setIsLoading(true);
      const storedMessages = await AsyncStorage.getItem(MESSAGES_KEY);
      
      if (storedMessages) {
        setMessages(JSON.parse(storedMessages));
      } else {
        // Initialize with mock data on first load
        setMessages(mockMessages);
        await AsyncStorage.setItem(MESSAGES_KEY, JSON.stringify(mockMessages));
      }
    } catch (error) {
      console.error('Failed to load messages:', error);
      // Fallback to mock data if loading fails
      setMessages(mockMessages);
    } finally {
      setIsLoading(false);
    }
  };

  const loadConversations = async () => {
    try {
      const storedConversations = await AsyncStorage.getItem(CONVERSATIONS_KEY);
      
      if (storedConversations) {
        setConversations(JSON.parse(storedConversations));
      } else {
        // Initialize with mock data on first load
        setConversations(mockConversations);
        await AsyncStorage.setItem(CONVERSATIONS_KEY, JSON.stringify(mockConversations));
      }
    } catch (error) {
      console.error('Failed to load conversations:', error);
      // Fallback to mock data if loading fails
      setConversations(mockConversations);
    }
  };

  const getUserConversations = useCallback(() => {
    if (!user) return [];
    return conversations.filter(conv => conv.participants.includes(user.id));
  }, [user, conversations]);

  const getConversationMessages = useCallback((conversationId: string) => {
    const conversation = conversations.find(c => c.id === conversationId);
    if (!conversation) return [];
    
    return messages.filter(m => {
      // Include messages for this listing
      if (m.listingId !== conversation.listingId) return false;
      
      // Include system messages
      if (m.senderId === 'system') return true;
      
      // Include regular messages between participants
      return conversation.participants.includes(m.senderId) && 
             conversation.participants.includes(m.receiverId);
    }).sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
  }, [conversations, messages]);

  const sendMessage = async (receiverId: string, listingId: string, content: string) => {
    try {
      if (!user) return false;
      
      // Create new message
      const newMessage: Message = {
        id: `msg_${Date.now()}`,
        senderId: user.id,
        receiverId,
        listingId,
        content,
        timestamp: new Date().toISOString(),
        read: false,
        type: 'user'
      };
      
      // Update messages
      const updatedMessages = [...messages, newMessage];
      setMessages(updatedMessages);
      await AsyncStorage.setItem(MESSAGES_KEY, JSON.stringify(updatedMessages));
      
      // Find or create conversation
      let conversation = conversations.find(c => 
        c.listingId === listingId && 
        c.participants.includes(user.id) && 
        c.participants.includes(receiverId)
      );
      
      if (conversation) {
        // Update existing conversation
        const updatedConversation = {
          ...conversation,
          lastMessage: content,
          lastMessageTime: newMessage.timestamp,
          unreadCount: conversation.unreadCount + (user.id === receiverId ? 0 : 1)
        };
        
        const updatedConversations = conversations.map(c => 
          c.id === conversation!.id ? updatedConversation : c
        );
        
        setConversations(updatedConversations);
        await AsyncStorage.setItem(CONVERSATIONS_KEY, JSON.stringify(updatedConversations));
      } else {
        // Create new conversation
        const listing = await AsyncStorage.getItem(MESSAGES_KEY);
        let listingTitle = 'Listing';
        
        if (listing) {
          const listings = JSON.parse(listing);
          const targetListing = listings.find((l: any) => l.id === listingId);
          if (targetListing) {
            listingTitle = targetListing.title;
          }
        }
        
        const newConversation: Conversation = {
          id: `conv_${Date.now()}`,
          participants: [user.id, receiverId],
          listingId,
          listingTitle,
          lastMessage: content,
          lastMessageTime: newMessage.timestamp,
          unreadCount: 1
        };
        
        const updatedConversations = [...conversations, newConversation];
        setConversations(updatedConversations);
        await AsyncStorage.setItem(CONVERSATIONS_KEY, JSON.stringify(updatedConversations));
      }
      
      return true;
    } catch (error) {
      console.error('Send message error:', error);
      return false;
    }
  };

  const markConversationAsRead = async (conversationId: string) => {
    try {
      if (!user) return false;
      
      const conversation = conversations.find(c => c.id === conversationId);
      if (!conversation) return false;
      
      // Update conversation unread count
      const updatedConversation = {
        ...conversation,
        unreadCount: 0
      };
      
      const updatedConversations = conversations.map(c => 
        c.id === conversationId ? updatedConversation : c
      );
      
      setConversations(updatedConversations);
      await AsyncStorage.setItem(CONVERSATIONS_KEY, JSON.stringify(updatedConversations));
      
      // Mark messages as read
      const conversationMessages = getConversationMessages(conversationId);
      const updatedMessages = messages.map(m => {
        if (
          conversationMessages.some(cm => cm.id === m.id) && 
          m.receiverId === user.id && 
          !m.read
        ) {
          return { ...m, read: true };
        }
        return m;
      });
      
      setMessages(updatedMessages);
      await AsyncStorage.setItem(MESSAGES_KEY, JSON.stringify(updatedMessages));
      
      return true;
    } catch (error) {
      console.error('Mark as read error:', error);
      return false;
    }
  };

  const sendSystemMessage = async (
    buyerId: string,
    sellerId: string,
    listingId: string,
    listingTitle: string,
    content: string,
    messageType: 'system' | 'offer' = 'system',
    metadata?: Message['metadata']
  ) => {
    try {
      const timestamp = new Date().toISOString();
      
      // Create a single system message that both participants can see
      const systemMessage: Message = {
        id: `sys_${Date.now()}`,
        senderId: 'system',
        receiverId: buyerId, // We'll use buyerId as primary receiver
        listingId,
        content,
        timestamp,
        read: false,
        type: messageType,
        metadata
      };
      
      // Update messages
      const updatedMessages = [...messages, systemMessage];
      setMessages(updatedMessages);
      await AsyncStorage.setItem(MESSAGES_KEY, JSON.stringify(updatedMessages));
      
      // Find or create conversation between buyer and seller
      let conversation = conversations.find(c => 
        c.listingId === listingId && 
        c.participants.includes(buyerId) && 
        c.participants.includes(sellerId)
      );
      
      if (conversation) {
        // Update existing conversation
        const updatedConversation = {
          ...conversation,
          lastMessage: content,
          lastMessageTime: timestamp,
          unreadCount: conversation.unreadCount + 1
        };
        
        const updatedConversations = conversations.map(c => 
          c.id === conversation!.id ? updatedConversation : c
        );
        
        setConversations(updatedConversations);
        await AsyncStorage.setItem(CONVERSATIONS_KEY, JSON.stringify(updatedConversations));
      } else {
        // Create new conversation
        const newConversation: Conversation = {
          id: `conv_${Date.now()}`,
          participants: [buyerId, sellerId],
          listingId,
          listingTitle,
          lastMessage: content,
          lastMessageTime: timestamp,
          unreadCount: 1
        };
        
        const updatedConversations = [...conversations, newConversation];
        setConversations(updatedConversations);
        await AsyncStorage.setItem(CONVERSATIONS_KEY, JSON.stringify(updatedConversations));
      }
      
      return true;
    } catch (error) {
      console.error('Send system message error:', error);
      return false;
    }
  };

  const getTotalUnreadCount = useCallback(() => {
    if (!user) return 0;
    return conversations
      .filter(c => c.participants.includes(user.id))
      .reduce((total, conv) => total + conv.unreadCount, 0);
  }, [user, conversations]);

  return {
    messages,
    conversations,
    isLoading,
    getUserConversations,
    getConversationMessages,
    sendMessage,
    sendSystemMessage,
    markConversationAsRead,
    getTotalUnreadCount
  };
});