import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTheme } from '../theme/ThemeProvider';
import HomeScreen from '../screens/HomeScreen';
import EditScreen from '../screens/EditScreen';

// Navigation types - defines what params each screen can receive
export type RootStackParamList = {
  Home: undefined; // Home screen doesn't need params
  Edit: { todoId?: string } | undefined; // Edit screen can have optional todoId
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const AppNavigator: React.FC = () => {
  const { theme } = useTheme();

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          // Apply theme colors to navigation headers
          headerStyle: {
            backgroundColor: theme.colors.background,
          },
          headerTintColor: theme.colors.text,
          headerTitleStyle: {
            fontWeight: theme.typography.fontWeight.bold,
            fontSize: theme.typography.fontSize.lg,
          },
          contentStyle: {
            backgroundColor: theme.colors.background,
          },
        }}
      >
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{
            headerShown: false, // Hide header since we have custom header with gradient
          }}
        />
        <Stack.Screen
          name="Edit"
          component={EditScreen}
          options={({ route }) => ({
            // Dynamic title based on whether we're editing or creating
            title: route.params?.todoId ? 'Edit Todo' : 'New Todo',
            presentation: 'modal', // Opens as modal on iOS
          })}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;

