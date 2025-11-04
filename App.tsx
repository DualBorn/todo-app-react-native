import React from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { ConvexProvider, ConvexReactClient } from 'convex/react';
import { ThemeProvider, useTheme } from './src/theme/ThemeProvider';
import AppNavigator from './src/navigation/AppNavigator';

// Get Convex deployment URL from environment variables
// Falls back to empty string if not set (will show connection error)
const CONVEX_URL = process.env.EXPO_PUBLIC_CONVEX_URL || '';

// Initialize Convex client with the deployment URL
const convex = new ConvexReactClient(CONVEX_URL);

// Inner component that needs theme context
// We need to separate this because ThemeProvider needs to wrap it
const AppContent: React.FC = () => {
  const { themeMode } = useTheme();

  return (
    <>
      {/* Status bar matches header background - transparent so header can extend behind it */}
      <StatusBar style="light" translucent backgroundColor="transparent" />
      <AppNavigator />
    </>
  );
};

export default function App() {
  // Provider order matters here:
  // 1. GestureHandlerRootView - required for drag & drop gestures
  // 2. SafeAreaProvider - handles safe areas for all screens
  // 3. ConvexProvider - provides database connection
  // 4. ThemeProvider - provides theme context and styled-components theme
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ConvexProvider client={convex}>
          <ThemeProvider>
            <AppContent />
          </ThemeProvider>
        </ConvexProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
