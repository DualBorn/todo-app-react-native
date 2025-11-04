import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeProvider as StyledThemeProvider } from 'styled-components/native';
import { lightTheme, darkTheme, Theme } from './themes';
import Animated, { useSharedValue, useAnimatedStyle, withTiming } from 'react-native-reanimated';

const THEME_STORAGE_KEY = '@todo_app_theme';

type ThemeMode = 'light' | 'dark';

interface ThemeContextType {
  theme: Theme;
  themeMode: ThemeMode;
  toggleTheme: () => void;
  setThemeMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};

interface ThemeProviderProps {
  children: ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const [themeMode, setThemeModeState] = useState<ThemeMode>('light');
  const [isLoading, setIsLoading] = useState(true);
  // Shared value for animated theme transitions
  const opacity = useSharedValue(1);

  // Load saved theme preference on app start
  useEffect(() => {
    const loadTheme = async () => {
      try {
        const savedTheme = await AsyncStorage.getItem(THEME_STORAGE_KEY);
        if (savedTheme === 'light' || savedTheme === 'dark') {
          setThemeModeState(savedTheme);
        }
      } catch (error) {
        console.error('Error loading theme:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadTheme();
  }, []);

  // Persist theme changes to storage
  useEffect(() => {
    if (!isLoading) {
      AsyncStorage.setItem(THEME_STORAGE_KEY, themeMode).catch((error) => {
        console.error('Error saving theme:', error);
      });
    }
  }, [themeMode, isLoading]);

  // Toggle between light and dark themes with smooth animation
  const toggleTheme = () => {
    const newMode = themeMode === 'light' ? 'dark' : 'light';
    // Fade out
    opacity.value = withTiming(0, { duration: 150 });
    // Wait for fade out, then change theme and fade in
    setTimeout(() => {
      setThemeModeState(newMode);
      opacity.value = withTiming(1, { duration: 150 });
    }, 150);
  };

  // Programmatically set theme mode (not currently used, but available)
  const setThemeMode = (mode: ThemeMode) => {
    opacity.value = withTiming(0, { duration: 150 });
    setTimeout(() => {
      setThemeModeState(mode);
      opacity.value = withTiming(1, { duration: 150 });
    }, 150);
  };

  // Animated style for smooth theme transitions
  const animatedStyle = useAnimatedStyle(() => {
    return {
      opacity: opacity.value,
    };
  });

  // Select theme object based on current mode
  const theme = themeMode === 'light' ? lightTheme : darkTheme;

  // Always provide context even during loading so useTheme() doesn't crash
  return (
    <ThemeContext.Provider value={{ theme, themeMode, toggleTheme, setThemeMode }}>
      <StyledThemeProvider theme={theme}>
        {isLoading ? (
          // Show immediately while loading (uses default light theme)
          <>{children}</>
        ) : (
          // Wrap in animated view for smooth transitions
          <Animated.View style={[{ flex: 1 }, animatedStyle]}>
            {children}
          </Animated.View>
        )}
      </StyledThemeProvider>
    </ThemeContext.Provider>
  );
};

