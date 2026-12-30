import axios from 'axios';
const axiosClient = axios.create({
  baseURL: (import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000').replace(/\/$/, ''),
  timeout: 15000,
});
axiosClient.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('token');
  if (token) config.headers.Authorization = 'Bearer ' + token;
  return config;
});
axiosClient.interceptors.response.use(response => response, error => {
  if (error.response?.status === 401 && sessionStorage.getItem('token')) {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('isLoggedIn');
    window.dispatchEvent(new Event('jsonut:unauthorized'));
  }
  return Promise.reject(error);
});
export default axiosClient;
