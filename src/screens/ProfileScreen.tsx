import React from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';
import { useAuth } from '../contexts/AuthContext';

export default function ProfileScreen() {
  const { user, signOut } = useAuth();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Профиль</Text>
      <Text style={styles.label}>Имя пользователя:</Text>
      <Text style={styles.value}>{user?.username}</Text>
      <Text style={styles.label}>Email:</Text>
      <Text style={styles.value}>{user?.email || 'Не указан'}</Text>
      <View style={styles.button}>
        <Button title="Выйти" onPress={signOut} color="#ff4444" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  label: { fontSize: 16, fontWeight: 'bold', marginTop: 10, color: '#555' },
  value: { fontSize: 18, marginBottom: 10 },
  button: { marginTop: 30 },
});