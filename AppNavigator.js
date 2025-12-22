import { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, StyleSheet, Image } from 'react-native';
import { colors } from '../theme/colors';
import { useAuth } from '../context/AuthContext';
import { Icon } from '../components/Icon';
import {
  LoginScreen,
  RegisterScreen,
  ClientHomeScreen,
  ProviderHomeScreen,
  OrdersScreen,
  ProfileScreen,
} from '../screens';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const SplashScreen = () => {
  return (
    <View style={styles.splash}>
      <Image
        source={require('../../assets/logo.png')}
        style={styles.splashLogo}
        resizeMode="contain"
      />
      <Text style={styles.splashText}>PRONTO</Text>
    </View>
  );
};

const ClientTabs = () => (
  <Tab.Navigator
    screenOptions={{
      headerShown: false,
      tabBarStyle: styles.tabBar,
      tabBarActiveTintColor: colors.primary,
      tabBarInactiveTintColor: colors.textMuted,
      tabBarLabelStyle: styles.tabLabel,
    }}
  >
    <Tab.Screen
      name="ClientHome"
      component={ClientHomeScreen}
      options={{
        tabBarLabel: 'Buscar',
        tabBarIcon: ({ color, size }) => <Icon name="search" size={size} color={color} />,
      }}
    />
    <Tab.Screen
      name="ClientOrders"
      component={OrdersScreen}
      options={{
        tabBarLabel: 'Pedidos',
        tabBarIcon: ({ color, size }) => <Icon name="list" size={size} color={color} />,
      }}
    />
    <Tab.Screen
      name="ClientProfile"
      component={ProfileScreen}
      options={{
        tabBarLabel: 'Conta',
        tabBarIcon: ({ color, size }) => <Icon name="person" size={size} color={color} />,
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
      tabBarLabelStyle: styles.tabLabel,
    }}
  >
    <Tab.Screen
      name="ProviderOrders"
      component={OrdersScreen}
      options={{
        tabBarLabel: 'Pedidos',
        tabBarIcon: ({ color, size }) => <Icon name="briefcase" size={size} color={color} />,
      }}
    />
    <Tab.Screen
      name="ProviderHome"
      component={ProviderHomeScreen}
      options={{
        tabBarLabel: 'Meu Perfil',
        tabBarIcon: ({ color, size }) => <Icon name="settings" size={size} color={color} />,
      }}
    />
    <Tab.Screen
      name="ProviderProfile"
      component={ProfileScreen}
      options={{
        tabBarLabel: 'Conta',
        tabBarIcon: ({ color, size }) => <Icon name="person" size={size} color={color} />,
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
  const { user, loading, isClient } = useAuth();
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  if (loading || showSplash) {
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
  splash: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  splashLogo: {
    width: 200,
    height: 200,
  },
  splashText: {
    fontSize: 42,
    fontWeight: '800',
    color: colors.primary,
    letterSpacing: 6,
    marginTop: 20,
  },
  tabBar: {
    backgroundColor: colors.card,
    borderTopColor: colors.cardBorder,
    borderTopWidth: 1,
    height: 65,
    paddingBottom: 8,
    paddingTop: 8,
  },
  tabLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
});
