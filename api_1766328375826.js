import * as SecureStore from 'expo-secure-store';
import Constants from 'expo-constants';

const API_URL = Constants.expoConfig?.extra?.apiUrl || 'YOUR_PUBLISHED_API_URL';

let authToken = null;

export const setToken = async (token) => {
  authToken = token;
  if (token) {
    await SecureStore.setItemAsync('authToken', token);
  } else {
    await SecureStore.deleteItemAsync('authToken');
  }
};

export const getToken = async () => {
  if (authToken) return authToken;
  authToken = await SecureStore.getItemAsync('authToken');
  return authToken;
};

export const api = async (endpoint, options = {}) => {
  if (API_URL === 'YOUR_PUBLISHED_API_URL') {
    throw new Error('Configure a URL da API em app.json');
  }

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
    throw new Error(data.error || 'Erro na requisição');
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

export const providers = {
  search: (category, city) =>
    api(`/providers?category=${encodeURIComponent(category)}&city=${encodeURIComponent(city)}`),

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

  updateStatus: (id, status) =>
    api(`/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  updatePayment: (id, paymentStatus) =>
    api(`/orders/${id}/pagamento`, {
      method: 'PATCH',
      body: JSON.stringify({ payment_status: paymentStatus }),
    }),
};

export const users = {
  getProfile: () => api('/users/profile'),
  updateProfile: (data) =>
    api('/users/profile', {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
};
