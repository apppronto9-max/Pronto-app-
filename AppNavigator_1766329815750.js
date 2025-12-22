import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import { useAuth } from '../context/AuthContext';
import {
  SplashScreen,
  LoginScreen,
  RegisterScreen,
  ClientHomeScreen,
  ClientOrdersScreen,
  ProviderHomeScreen,
  ProviderOrdersScreen,
  ProfileScreen,
} from '../screens';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const TabIcon = ({ focused, label }) => (
  <View style={styles.tabIcon}>
    <Text style={[styles.tabLabel, focused && styles.tabLabelActive]}>
      {label}
    </Text>
  </View>
);

const ClientTabs = () => (
  <Tab.Navigator
    screenOptions={{
      headerShown: false,
      tabBarStyle: styles.tabBar,
      tabBarActiveTintColor: colors.primary,
      tabBarInactiveTintColor: colors.textMuted,
    }}
  >
    <Tab.Screen
      name="ClientHome"
      component={ClientHomeScreen}
      options={{
        tabBarLabel: 'Buscar',
        tabBarIcon: ({ focused }) => <TabIcon focused={focused} label="B" />,
      }}
    />
    <Tab.Screen
      name="ClientOrders"
      component={ClientOrdersScreen}
      options={{
        tabBarLabel: 'Pedidos',
        tabBarIcon: ({ focused }) => <TabIcon focused={focused} label="P" />,
      }}
    />
    <Tab.Screen
      name="ClientProfile"
      component={ProfileScreen}
      options={{
        tabBarLabel: 'Perfil',
        tabBarIcon: ({ focused }) => <TabIcon focused={focused} label="U" />,
      }}
    />
  </Tab.Navigator>
);

const ProviderTabs = () => (
  <Tab.Navigator
    screenOptions={{
      headerShown: false,
      tabBarStyle: styles.tabBar,
      tabBarActiveTintColor: colors.primary,
      tabBarInactiveTintColor: colors.textMuted,
    }}
  >
    <Tab.Screen
      name="ProviderHome"
      component={ProviderHomeScreen}
      options={{
        tabBarLabel: 'Perfil',
        tabBarIcon: ({ focused }) => <TabIcon focused={focused} label="P" />,
      }}
    />
    <Tab.Screen
      name="ProviderOrders"
      component={ProviderOrdersScreen}
      options={{
        tabBarLabel: 'Pedidos',
        tabBarIcon: ({ focused }) => <TabIcon focused={focused} label="O" />,
      }}
    />
    <Tab.Screen
      name="ProviderProfile"
      component={ProfileScreen}
      options={{
        tabBarLabel: 'Conta',
        tabBarIcon: ({ focused }) => <TabIcon focused={focused} label="C" />,
      }}
    />
  </Tab.Navigator>
);

const AuthStack = () => (
  <Stack.Navigator
    screenOptions={{
      headerShown: false,
      contentStyle: { backgroundColor: colors.background },
    }}
  >
    <Stack.Screen name="Login" component={LoginScreen} />
    <Stack.Screen name="Register" component={RegisterScreen} />
  </Stack.Navigator>
);

export const AppNavigator = () => {
  const { user, loading, isClient, isProvider } = useAuth();

  if (loading) {
    return <SplashScreen />;
  }

  return (
    <NavigationContainer>
      {!user ? (
        <AuthStack />
      ) : isClient ? (
        <ClientTabs />
      ) : (
        <ProviderTabs />
      )}
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: colors.card,
    borderTopColor: colors.cardBorder,
    borderTopWidth: 1,
    height: 60,
    paddingBottom: 8,
    paddingTop: 8,
  },
  tabIcon: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.textMuted,
  },
  tabLabelActive: {
    color: colors.primary,
  },
});
