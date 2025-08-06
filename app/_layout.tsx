import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { StatusBar } from "expo-status-bar";
import { AuthContext } from "@/hooks/auth-store";
import { ListingsContext } from "@/hooks/listings-store";
import { MessagesContext } from "@/hooks/messages-store";
import { OffersContext } from "@/hooks/offers-store";
import { PaymentContext } from "@/hooks/payment-store";
import { Colors } from "@/constants/colors";

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

function RootLayoutNav() {
  return (
    <Stack 
      screenOptions={{ 
        headerBackTitle: "Back",
        headerStyle: {
          backgroundColor: Colors.white,
        },
        headerTintColor: Colors.primary,
        headerTitleStyle: {
          fontWeight: 'bold',
        },
        contentStyle: {
          backgroundColor: Colors.background,
        }
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen 
        name="auth/login" 
        options={{ 
          title: "Login",
          headerShown: false,
        }} 
      />
      <Stack.Screen 
        name="auth/register" 
        options={{ 
          title: "Create Account",
          headerShown: false,
        }} 
      />
      <Stack.Screen 
        name="listing/[id]" 
        options={{ 
          title: "Listing Details",
        }} 
      />
      <Stack.Screen 
        name="listing/create" 
        options={{ 
          title: "Create Listing",
        }} 
      />
      <Stack.Screen 
        name="listing/edit/[id]" 
        options={{ 
          title: "Edit Listing",
        }} 
      />
      <Stack.Screen 
        name="messages/[id]" 
        options={{ 
          title: "Conversation",
        }} 
      />
      <Stack.Screen 
        name="profile/edit" 
        options={{ 
          title: "Edit Profile",
        }} 
      />
      <Stack.Screen 
        name="admin/login" 
        options={{ 
          title: "Admin Login",
          headerShown: false,
        }} 
      />
      <Stack.Screen 
        name="admin/dashboard" 
        options={{ 
          title: "Admin Dashboard",
        }} 
      />
    </Stack>
  );
}

export default function RootLayout() {
  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <AuthContext>
        <ListingsContext>
          <MessagesContext>
            <OffersContext>
              <PaymentContext>
                <GestureHandlerRootView style={{ flex: 1 }}>
                  <StatusBar style="dark" />
                  <RootLayoutNav />
                </GestureHandlerRootView>
              </PaymentContext>
            </OffersContext>
          </MessagesContext>
        </ListingsContext>
      </AuthContext>
    </QueryClientProvider>
  );
}