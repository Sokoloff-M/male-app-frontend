import React from 'react';
import { View, Text, StyleSheet, Button } from 'react-native';
import { useAuth } from '../contexts/AuthContext';

export default function ProfileScreen() {
  const { user, signOut } = useAuth();
  
  return (
    <View style={styles.container}>
      <Text style={styles.title}>👤 Профиль</Text>
      <Text style={styles.username}>Пользователь: {user?.username}</Text>
      <Text style={styles.subtitle}>Настройки и статистика (в разработке)</Text>
      <View style={styles.buttonContainer}>
        <Button title="Выйти" onPress={signOut} color="#ff4444" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  title: { fontSize: 28, fontWeight: 'bold', marginBottom: 20 },
  username: { fontSize: 18, marginBottom: 10, color: '#333' },
  subtitle: { fontSize: 16, color: '#666', textAlign: 'center', marginBottom: 30 },
  buttonContainer: { marginTop: 20, width: '80%' },
});