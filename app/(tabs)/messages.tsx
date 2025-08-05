import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  FlatList, 
  RefreshControl 
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/hooks/auth-store';
import { useMessages } from '@/hooks/messages-store';
import { MessageItem } from '@/components/MessageItem';
import { Button } from '@/components/Button';
import { Colors } from '@/constants/colors';

export default function MessagesScreen() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const { getUserConversations, isLoading } = useMessages();
  const [refreshing, setRefreshing] = useState(false);
  
  const conversations = getUserConversations();

  useEffect(() => {
    // Refresh conversations when screen is focused
    const refresh = async () => {
      if (isAuthenticated) {
        await handleRefresh();
      }
    };
    
    refresh();
  }, [isAuthenticated]);

  const handleRefresh = async () => {
    setRefreshing(true);
    // Simulate refresh delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    setRefreshing(false);
  };

  const navigateToLogin = () => {
    router.push('/auth/login');
  };

  if (!isAuthenticated) {
    return (
      <View style={styles.authContainer}>
        <Text style={styles.authTitle}>Your Messages</Text>
        <Text style={styles.authMessage}>
          Login or create an account to message sellers and view your conversations
        </Text>
        <Button 
          title="Login / Register" 
          onPress={navigateToLogin} 
          style={styles.authButton}
        />
      </View>
    );
  }

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <Text>Loading conversations...</Text>
      </View>
    );
  }

  if (conversations.length === 0) {
    return (
      <View style={styles.centered}>
        <Text style={styles.emptyText}>
          You don&apos;t have any messages yet
        </Text>
        <Text style={styles.emptySubtext}>
          When you contact a seller, your conversation will appear here
        </Text>
        <Button 
          title="Browse Listings" 
          onPress={() => router.push('/(tabs)/search')} 
          style={styles.browseButton}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={conversations}
        renderItem={({ item }) => <MessageItem conversation={item} />}
        keyExtractor={item => item.id}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[Colors.primary]}
            tintColor={Colors.primary}
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 16,
    color: Colors.textLight,
    textAlign: 'center',
    marginBottom: 24,
  },
  browseButton: {
    width: '80%',
  },
  authContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  authTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 12,
  },
  authMessage: {
    fontSize: 16,
    color: Colors.textLight,
    textAlign: 'center',
    marginBottom: 24,
  },
  authButton: {
    width: '80%',
  },
});