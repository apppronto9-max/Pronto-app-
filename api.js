import Constants from 'expo-constants';
import { Platform } from 'react-native';

const API_URL = Constants.expoConfig?.extra?.apiUrl || 'http://localhost:5000';

let authToken = null;

// Storage adapter: SecureStore on native, localStorage on web
const storage = {
  getItem: async (key) => {
    if (Platform.OS === 'web') {
      return localStorage.getItem(key);
    }
    const SecureStore = require('expo-secure-store');
    return SecureStore.getItemAsync(key);
  },
  setItem: async (key, value) => {
    if (Platform.OS === 'web') {
      localStorage.setItem(key, value);
      return;
    }
    const SecureStore = require('expo-secure-store');
    await SecureStore.setItemAsync(key, value);
  },
  removeItem: async (key) => {
    if (Platform.OS === 'web') {
      localStorage.removeItem(key);
      return;
    }
    const SecureStore = require('expo-secure-store');
    await SecureStore.deleteItemAsync(key);
  },
};

export const setToken = async (token) => {
  authToken = token;
  if (token) {
    await storage.setItem('authToken', token);
  } else {
    await storage.removeItem('authToken');
  }
};

export const getToken = async () => {
  if (authToken) return authToken;
  authToken = await storage.getItem('authToken');
  return authToken;
};

export const api = async (endpoint, options = {}) => {
  const token = await getToken();
  
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_URL}/api${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Erro na requisicao');
  }

  return data;
};

export const auth = {
  register: (email, password, name, role) =>
    api('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, name, role }),
    }),

  login: async (email, password) => {
    const data = await api('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    await setToken(data.token);
    return data;
  },

  logout: async () => {
    await setToken(null);
  },
};

export const categories = {
  list: () => api('/categories'),
};

export const providers = {
  search: (category, city) =>
    api(`/providers?category=${encodeURIComponent(category)}&city=${encodeURIComponent(city || '')}`),

  getProfile: () => api('/providers/me'),

  saveProfile: (data) =>
    api('/providers/me', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};

export const orders = {
  list: () => api('/orders'),

  create: (data) =>
    api('/orders', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  accept: (id) =>
    api(`/orders/${id}/aceitar`, {
      method: 'PATCH',
    }),

  updateStatus: (id, status) =>
    api(`/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  confirm: (id, code) =>
    api(`/orders/${id}/confirmar`, {
      method: 'PATCH',
      body: JSON.stringify({ code }),
    }),

  updatePayment: (id, paymentStatus) =>
    api(`/orders/${id}/pagamento`, {
      method: 'PATCH',
      body: JSON.stringify({ payment_status: paymentStatus }),
    }),
};
