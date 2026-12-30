import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

// Set EXPO_PUBLIC_API_URL to your computer's LAN address when using Expo Go on a phone.
export const API_URL = (process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000').replace(/\/$/, '');

const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 15000,
});

apiClient.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync('jsonut_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const imageUrl = (path?: string | null) => {
  if (!path) return null;
  return path.startsWith('http') ? path : `${API_URL}${path.startsWith('/') ? '' : '/'}${path}`;
};

export default apiClient;
