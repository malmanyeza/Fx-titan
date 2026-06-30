import React, { useEffect } from 'react';
import { StyleSheet, View, ActivityIndicator, Text } from 'react-native';
import { Slot, Stack, useRouter, useSegments } from 'expo-router';
import { useFonts, Inter_400Regular, Inter_600SemiBold, Inter_700Bold, Inter_800ExtraBold } from '@expo-google-fonts/inter';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { supabase } from '../services/supabase';
import { useAuthStore } from '../store/useAuthStore';
import { RadialGlowBackground } from '../components/ui/RadialGlowBackground';
import { Colors } from '../constants/theme';

// Create a React Query client
const queryClient = new QueryClient();

export default function RootLayout() {
  const router = useRouter();
  const segments = useSegments();
  const { session, loading, initialized, setSession, setInitialized } = useAuthStore();

  // Load Google Fonts
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_800ExtraBold,
  });

  // Listen for Supabase Auth state changes
  useEffect(() => {
    const isMockMode = !process.env.EXPO_PUBLIC_SUPABASE_URL || 
      process.env.EXPO_PUBLIC_SUPABASE_URL === 'https://your-supabase-project.supabase.co';

    if (isMockMode) {
      console.log('Running app in Offline Mock Mode (placeholder Supabase credentials detected).');
      // Set session to null to mark loading as false, then set initialized to true
      setSession(null).then(() => {
        setInitialized(true);
      });
      return;
    }

    // Check active session first
    supabase.auth.getSession()
      .then(({ data: { session: currentSession } }) => {
        setSession(currentSession).then(() => {
          setInitialized(true);
        });
      })
      .catch((err) => {
        console.error('Failed to get Supabase session, falling back to offline initialization:', err);
        setInitialized(true);
      });

    // Subscribe to auth state updates
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, currentSession) => {
      setSession(currentSession);
      setInitialized(true);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Handle routing redirection based on auth state
  useEffect(() => {
    if (!initialized || !fontsLoaded) return;

    // Check if the user is currently inside the (tabs) folder or other authenticated screens
    const inAuthGroup = segments[0] === '(auth)';

    if (!session && !inAuthGroup) {
      // User is not logged in, redirect them to the auth screens
      router.replace('/(auth)/welcome');
    } else if (session && inAuthGroup) {
      // User is logged in, redirect them to the dashboard tabs
      router.replace('/(tabs)');
    }
  }, [session, initialized, fontsLoaded, segments]);

  // Show a premium loading screen while auth is initializing or fonts are loading
  if (!initialized || !fontsLoaded || (loading && !session)) {
    return (
      <RadialGlowBackground showGoldGlow>
        <View style={styles.loadingContainer}>
          <View style={styles.branding}>
            <Text style={styles.logoPart1}>FX</Text>
            <View style={styles.divider} />
            <Text style={styles.logoPart2}>TITAN</Text>
          </View>
          <ActivityIndicator size="large" color={Colors.dark.gold} style={styles.spinner} />
          <Text style={styles.loadingText}>INITIALIZING COMMAND CENTER...</Text>
        </View>
      </RadialGlowBackground>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: '#08111F' },
          }}
        >
          <Stack.Screen name="(auth)" options={{ animation: 'fade' }} />
          <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
          <Stack.Screen name="verification/index" />
          <Stack.Screen name="verification/upload" />
          <Stack.Screen name="course/[id]" options={{ presentation: 'modal' }} />
          <Stack.Screen name="video/[id]" options={{ presentation: 'fullScreenModal' }} />
        </Stack>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  branding: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 24,
  },
  logoPart1: {
    fontSize: 36,
    fontWeight: '900',
    color: '#ffffff',
    letterSpacing: 2,
  },
  logoPart2: {
    fontSize: 36,
    fontWeight: '900',
    color: Colors.dark.gold,
    letterSpacing: 2,
  },
  divider: {
    width: 2,
    height: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  spinner: {
    marginBottom: 20,
  },
  loadingText: {
    color: '#64748B',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 3,
  },
});
