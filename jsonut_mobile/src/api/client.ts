import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

// Isi EXPO_PUBLIC_API_URL di file .env dengan alamat IPv4 komputer.
// Contoh: http://192.168.1.10:3000
// Android Emulator: http://10.0.2.2:3000
// Expo Go di HP fisik: gunakan IPv4 komputer, bukan localhost.
export const API_URL = (
  process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000'
).replace(/\/$/, '');

const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 15000,
});

apiClient.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync('jsonut_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Backend menyimpan foto sebagai path relatif /uploads/products/...
// Semua foto katalog dan detail produk menggunakan alamat server yang sama.
export const imageUrl = (path?: string | null) => {
  if (!path) return null;

  // Kompatibilitas jika ada data lama yang menyimpan localhost secara penuh.
  if (/^https?:\/\//i.test(path)) {
    return path.replace(
      /^https?:\/\/(localhost|127\.0\.0\.1)(:\\d+)?/i,
      API_URL
    );
  }

  return `${API_URL}${path.startsWith('/') ? '' : '/'}${path}`;
};

export default apiClient;
