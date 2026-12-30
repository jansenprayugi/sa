import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

export const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

const client = axios.create({
  baseURL: API_URL.replace(/\/$/, ''),
  timeout: 15000,
});

client.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync('jsonut_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default client;