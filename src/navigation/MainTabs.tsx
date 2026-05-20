import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import WorkoutListScreen from '../screens/WorkoutListScreen';
import NutritionScreen from '../screens/NutritionScreen';
import HobbyScreen from '../screens/HobbyScreen';
import ProfileScreen from '../screens/ProfileScreen';

const Tab = createBottomTabNavigator();

export default function MainTabs() {
  return (
    <Tab.Navigator>
      <Tab.Screen name="Тренировки" component={WorkoutListScreen} />
      <Tab.Screen name="Питание" component={NutritionScreen} />
      <Tab.Screen name="Хобби" component={HobbyScreen} />
      <Tab.Screen name="Профиль" component={ProfileScreen} />
    </Tab.Navigator>
  );
}