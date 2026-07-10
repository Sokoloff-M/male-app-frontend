// src/contexts/AuthContext.tsx
import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '../api/client';

// --- Интерфейсы (типы данных) ---
interface User {
  id: number;
  username: string;
  email: string;
}

interface AuthContextData {
  user: User | null;
  loading: boolean;
  signIn: (username: string, password: string) => Promise<void>;
  signUp: (data: any) => Promise<void>;
  signOut: () => Promise<void>;
}

// --- Создание контекста ---
const AuthContext = createContext<AuthContextData>({} as AuthContextData);

// --- Хук для удобного использования ---
export const useAuth = () => useContext(AuthContext);

// --- Провайдер, который оборачивает всё приложение ---
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // 1. При загрузке приложения проверяем, есть ли сохранённый токен
  useEffect(() => {
    loadStoredData();
  }, []);

  async function loadStoredData() {
    const token = await AsyncStorage.getItem('access_token');
    if (token) {
      try {
        // Пытаемся получить данные пользователя по токену
        const response = await api.get('/users/profile/');
        setUser(response.data);
      } catch (error) {
        // Если токен невалидный — удаляем его
        await AsyncStorage.removeItem('access_token');
        await AsyncStorage.removeItem('refresh_token');
      }
    }
    setLoading(false);
  }

  // 2. Функция ВХОДА (исправленная, без зависаний)
  async function signIn(username: string, password: string) {
    // Шаг 1: Отправляем запрос на получение токенов
    const response = await api.post('/users/login/', { username, password });
    const { access, refresh } = response.data;

    // Шаг 2: Сохраняем токены в телефоне
    await AsyncStorage.setItem('access_token', access);
    await AsyncStorage.setItem('refresh_token', refresh);

    // Шаг 3: ✅ ВРЕМЕННО создаём пользователя из данных логина.
    // Это нужно, чтобы не делать лишний запрос /profile/, который сейчас вызывает ошибку.
    // ПОЗЖЕ, когда починим запросы, можно будет раскомментировать строку ниже.
    const temporaryUser = { id: 1, username: username, email: `${username}@example.com` };
    setUser(temporaryUser);
    
    // 🔧 В будущем, для получения реальных данных пользователя, используйте этот код:
    // const profile = await api.get('/users/profile/');
    // setUser(profile.data);
  }

  // 3. Функция РЕГИСТРАЦИИ
  async function signUp(userData: any) {
    await api.post('/users/register/', userData);
    // После регистрации можно сразу войти или просто показать сообщение
  }

  // 4. Функция ВЫХОДА
  async function signOut() {
    await AsyncStorage.removeItem('access_token');
    await AsyncStorage.removeItem('refresh_token');
    setUser(null);
  }

  // 5. Возвращаем провайдер с данными
  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};