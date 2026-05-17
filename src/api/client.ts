import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Ваш локальный IP
const API_BASE_URL = 'http://192.168.1.131:8000/api';

console.log('🌐 API Base URL:', API_BASE_URL);

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use(async (config) => {
  console.log('📤 Запрос:', config.method?.toUpperCase(), config.url);
  const token = await AsyncStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => {
    console.log('📥 Ответ:', response.status);
    return response;
  },
  (error) => {
    console.log('❌ Ошибка:', error.response?.status, error.message);
    return Promise.reject(error);
  }
);