import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '../api/client';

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

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export const useAuth = () => useContext(AuthContext);

export const AuthProvider: React.FC = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStoredData();
  }, []);

  async function loadStoredData() {
    const token = await AsyncStorage.getItem('access_token');
    if (token) {
      try {
        const response = await api.get('/users/profile/');
        setUser(response.data);
      } catch (error) {
        await AsyncStorage.removeItem('access_token');
      }
    }
    setLoading(false);
  }

  async function signIn(username: string, password: string) {
    const response = await api.post('/users/login/', { username, password });
    const { access, refresh } = response.data;
    await AsyncStorage.setItem('access_token', access);
    await AsyncStorage.setItem('refresh_token', refresh);
    const profile = await api.get('/users/profile/');
    setUser(profile.data);
  }

  async function signUp(userData: any) {
    await api.post('/users/register/', userData);
    // После регистрации можно сразу залогинить или отправить на экран логина
  }

  async function signOut() {
    await AsyncStorage.removeItem('access_token');
    await AsyncStorage.removeItem('refresh_token');
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};