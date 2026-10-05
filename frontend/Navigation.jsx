import { Platform, View, StyleSheet } from 'react-native';
import { ActivityIndicator, Icon } from 'react-native-paper';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useAuth } from '@/contexts/AuthContext';
import { useAppTheme } from '@/contexts/ThemeContext';
import { fonts } from '@/theme/theme';

import LoginScreen from '@/screens/auth/LoginScreen';
import RegisterScreen from '@/screens/auth/RegisterScreen';
import MyPlantsScreen from '@/screens/main/MyPlantsScreen';
import AddPlantScreen from '@/screens/main/AddPlantScreen';
import PlantDetailScreen from '@/screens/main/PlantDetailScreen';
import EditPlantScreen from '@/screens/main/EditPlantScreen';
import CalendarScreen from '@/screens/main/CalendarScreen';
import RemindersScreen from '@/screens/main/RemindersScreen';
import ProfileScreen from '@/screens/main/ProfileScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const TAB_ICONS = {
  Plants: ['sprout', 'sprout-outline'],
  Calendar: ['calendar-month', 'calendar-month-outline'],
  Reminders: ['bell', 'bell-outline'],
  Profile: ['account-circle', 'account-circle-outline'],
};

function MainTabs() {
  const { paperTheme } = useAppTheme();
  const { palette } = paperTheme;

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: palette.moss,
        tabBarInactiveTintColor: palette.inkSoft,
        tabBarStyle: {
          backgroundColor: palette.sheet,
          borderTopColor: palette.line,
          // The web build has no safe-area padding, so give the labels room.
          ...(Platform.OS === 'web' ? { height: 64, paddingBottom: 8 } : null),
        },
        tabBarLabelStyle: { fontFamily: fonts.medium, fontSize: 12 },
        tabBarIcon: ({ focused, color, size }) => (
          <Icon source={TAB_ICONS[route.name][focused ? 0 : 1]} color={color} size={size} />
        ),
      })}
    >
      <Tab.Screen name="Plants" component={MyPlantsScreen} />
      <Tab.Screen name="Calendar" component={CalendarScreen} />
      <Tab.Screen name="Reminders" component={RemindersScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

export function Navigation() {
  const { isAuthenticated, isAuthLoading } = useAuth();
  const { navigationTheme, paperTheme } = useAppTheme();

  if (isAuthLoading) {
    return (
      <View style={[styles.center, { backgroundColor: paperTheme.colors.background }]}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  const stackOptions = {
    headerShadowVisible: false,
    headerTitleStyle: { fontFamily: fonts.semibold },
    headerTintColor: paperTheme.palette.ink,
    headerBackButtonDisplayMode: 'minimal',
    contentStyle: { backgroundColor: paperTheme.colors.background },
  };

  return (
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator screenOptions={stackOptions}>
        {isAuthenticated ? (
          <>
            <Stack.Screen name="Home" component={MainTabs} options={{ headerShown: false }} />
            <Stack.Screen
              name="AddPlant"
              component={AddPlantScreen}
              options={{ title: 'New plant', presentation: 'modal' }}
            />
            <Stack.Screen
              name="PlantDetail"
              component={PlantDetailScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="EditPlant"
              component={EditPlantScreen}
              options={{ title: 'Edit plant' }}
            />
          </>
        ) : (
          <>
            <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
            <Stack.Screen
              name="Register"
              component={RegisterScreen}
              options={{ title: '', headerTransparent: true, headerTintColor: '#F6F3E8' }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});
