import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../contexts/AuthContext';
import LoginScreen from '../screens/LoginScreen';
import MainScreen from '../screens/MainScreen';
import WorkoutsListScreen from '../screens/WorkoutListScreen';
import NutritionScreen from '../screens/NutritionScreen';
import ProfileScreen from '../screens/ProfileScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  const { user, loading } = useAuth();

  if (loading) {
    return null; // Можно добавить экран загрузки
  }

  return (
    <NavigationContainer>
      <Stack.Navigator>
        {!user ? (
          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        ) : (
          <>
            <Stack.Screen name="Main" component={MainScreen} options={{ title: 'Главная' }} />
            <Stack.Screen name="Workouts" component={WorkoutsListScreen} options={{ title: 'Тренировки' }} />
            <Stack.Screen name="Nutrition" component={NutritionScreen} options={{ title: 'Питание' }} />
            <Stack.Screen name="Profile" component={ProfileScreen} options={{ title: 'Профиль' }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}