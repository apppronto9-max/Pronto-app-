import { createContext, useContext, useState, useEffect } from 'react';
import { auth, getToken, setToken } from '../services/api';
import * as SecureStore from 'expo-secure-store';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const token = await getToken();
      const userData = await SecureStore.getItemAsync('userData');
      
      if (token && userData) {
        setUser(JSON.parse(userData));
      }
    } catch (error) {
      console.log('Auth check error:', error);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    const data = await auth.login(email, password);
    await SecureStore.setItemAsync('userData', JSON.stringify(data.user));
    setUser(data.user);
    return data;
  };

  const register = async (email, password, name, role) => {
    const data = await auth.register(email, password, name, role);
    return data;
  };

  const logout = async () => {
    await auth.logout();
    await SecureStore.deleteItemAsync('userData');
    setUser(null);
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    isAuthenticated: !!user,
    isClient: user?.role === 'cliente',
    isProvider: user?.role === 'prestador',
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
