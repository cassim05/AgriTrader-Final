import { Conversation, Message } from '@/types';

export const mockMessages: Message[] = [
  {
    id: '1',
    senderId: '2',
    receiverId: '1',
    listingId: '1',
    content: 'Hello, I\'m interested in your Angus cattle. Are they still available?',
    timestamp: '2025-07-20T10:30:00Z',
    read: true,
    type: 'user'
  },
  {
    id: '2',
    senderId: '1',
    receiverId: '2',
    listingId: '1',
    content: 'Yes, they are still available. When would you like to come see them?',
    timestamp: '2025-07-20T11:45:00Z',
    read: true,
    type: 'user'
  },
  {
    id: '3',
    senderId: '2',
    receiverId: '1',
    listingId: '1',
    content: 'Great! I could come this Thursday. Do you have health certificates for them?',
    timestamp: '2025-07-20T12:15:00Z',
    read: true,
    type: 'user'
  },
  {
    id: '4',
    senderId: '1',
    receiverId: '2',
    listingId: '1',
    content: 'Thursday works. Yes, I have all health certificates and vaccination records available.',
    timestamp: '2025-07-20T14:30:00Z',
    read: false,
    type: 'user'
  },
  {
    id: '5',
    senderId: '3',
    receiverId: '4',
    listingId: '4',
    content: 'Hi, I\'m looking for dairy goats. Are yours good milk producers?',
    timestamp: '2025-07-22T09:20:00Z',
    read: true,
    type: 'user'
  },
  {
    id: '6',
    senderId: '4',
    receiverId: '3',
    listingId: '4',
    content: 'Hello! Yes, they produce about 1 gallon per day on average. They\'re very gentle too.',
    timestamp: '2025-07-22T10:05:00Z',
    read: false,
    type: 'user'
  }
];

export const mockConversations: Conversation[] = [
  {
    id: '1',
    participants: ['1', '2'],
    listingId: '1',
    listingTitle: 'Angus Beef Cattle - Premium Quality',
    lastMessage: 'Thursday works. Yes, I have all health certificates and vaccination records available.',
    lastMessageTime: '2025-07-20T14:30:00Z',
    unreadCount: 1
  },
  {
    id: '2',
    participants: ['3', '4'],
    listingId: '4',
    listingTitle: 'Nubian Goats - Dairy Producers',
    lastMessage: 'Hello! Yes, they produce about 1 gallon per day on average. They\'re very gentle too.',
    lastMessageTime: '2025-07-22T10:05:00Z',
    unreadCount: 1
  }
];