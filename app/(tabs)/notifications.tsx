import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  FlatList, 
  TouchableOpacity,
  RefreshControl,
  Alert
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Bell, BellOff, Trash2, CheckCheck } from 'lucide-react-native';
import { useAuth } from '@/hooks/auth-store';
import { Colors } from '@/constants/colors';
import { NotificationCard } from '@/components/NotificationCard';
import { Notification } from '@/types';

// Mock notifications data
const mockNotifications: Notification[] = [
  {
    id: '1',
    userId: '1',
    type: 'message',
    title: 'New Message',
    message: 'John Farmer sent you a message about "Angus Beef Cattle"',
    data: { conversationId: '1', listingId: '1' },
    read: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(), // 30 minutes ago
  },
  {
    id: '2',
    userId: '1',
    type: 'listing_match',
    title: 'New Listing Match',
    message: 'A new Golden Retriever listing matches your saved search "Dogs under $1500"',
    data: { listingId: '7', savedSearchId: '1' },
    read: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // 2 hours ago
  },
  {
    id: '3',
    userId: '1',
    type: 'price_drop',
    title: 'Price Drop Alert',
    message: 'Persian Cats price dropped from $900 to $800',
    data: { listingId: '8' },
    read: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(), // 6 hours ago
  },
  {
    id: '4',
    userId: '1',
    type: 'payment',
    title: 'Payment Successful',
    message: 'Your premium listing payment of $29.99 has been processed',
    data: { paymentId: 'pay_123', listingId: '1' },
    read: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // 1 day ago
  },
  {
    id: '5',
    userId: '1',
    type: 'review',
    title: 'New Review',
    message: 'Sarah Shepherd left you a 5-star review',
    data: { reviewId: 'rev_123', sellerId: '2' },
    read: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(), // 2 days ago
  },
  {
    id: '6',
    userId: '1',
    type: 'system',
    title: 'Welcome to AgriTrader!',
    message: 'Complete your profile to start buying and selling animals',
    data: {},
    read: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7).toISOString(), // 1 week ago
  },
];

export default function NotificationsScreen() {
  const router = useRouter();
  const { isAuthenticated, user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>(mockNotifications);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/auth/login');
      return;
    }
  }, [isAuthenticated, router]);

  const handleNotificationPress = (notification: Notification) => {
    console.log('Notification pressed:', notification);
    
    // Navigate based on notification type
    switch (notification.type) {
      case 'message':
        if (notification.data?.conversationId) {
          router.push(`/messages/${notification.data.conversationId}` as any);
        }
        break;
      case 'listing_match':
      case 'price_drop':
        if (notification.data?.listingId) {
          router.push(`/listing/${notification.data.listingId}` as any);
        }
        break;
      case 'payment':
        router.push('/(tabs)/profile');
        break;
      case 'review':
        router.push('/(tabs)/profile');
        break;
      default:
        break;
    }
  };

  const handleMarkAsRead = (notificationId: string) => {
    setNotifications(prev => 
      prev.map(notification => 
        notification.id === notificationId 
          ? { ...notification, read: true }
          : notification
      )
    );
  };

  const handleMarkAllAsRead = () => {
    setNotifications(prev => 
      prev.map(notification => ({ ...notification, read: true }))
    );
  };

  const handleClearAll = () => {
    Alert.alert(
      'Clear All Notifications',
      'Are you sure you want to clear all notifications? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Clear All', 
          style: 'destructive',
          onPress: () => setNotifications([])
        }
      ]
    );
  };

  const onRefresh = async () => {
    setRefreshing(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    setRefreshing(false);
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const renderNotification = ({ item }: { item: Notification }) => (
    <NotificationCard
      notification={item}
      onPress={handleNotificationPress}
      onMarkAsRead={handleMarkAsRead}
    />
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Bell size={64} color={Colors.textLight} />
      <Text style={styles.emptyTitle}>No Notifications</Text>
      <Text style={styles.emptyMessage}>
        You&apos;re all caught up! New notifications will appear here.
      </Text>
    </View>
  );

  if (!isAuthenticated) {
    return null;
  }

  return (
    <>
      <Stack.Screen 
        options={{ 
          title: `Notifications${unreadCount > 0 ? ` (${unreadCount})` : ''}`,
          headerRight: () => (
            <View style={styles.headerActions}>
              {notifications.length > 0 && (
                <>
                  <TouchableOpacity
                    onPress={handleMarkAllAsRead}
                    style={styles.headerButton}
                  >
                    <CheckCheck size={20} color={Colors.primary} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={handleClearAll}
                    style={styles.headerButton}
                  >
                    <Trash2 size={20} color={Colors.error} />
                  </TouchableOpacity>
                </>
              )}
            </View>
          )
        }} 
      />
      
      <View style={styles.container}>
        {notifications.length === 0 ? (
          renderEmptyState()
        ) : (
          <FlatList
            data={notifications}
            renderItem={renderNotification}
            keyExtractor={(item) => item.id}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={[Colors.primary]}
                tintColor={Colors.primary}
              />
            }
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContainer}
          />
        )}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  headerButton: {
    padding: 8,
  },
  listContainer: {
    flexGrow: 1,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.text,
    marginTop: 16,
    marginBottom: 8,
  },
  emptyMessage: {
    fontSize: 16,
    color: Colors.textLight,
    textAlign: 'center',
    lineHeight: 24,
  },
});