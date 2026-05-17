import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useAuth } from '../contexts/AuthContext';

export default function MainScreen({ navigation }: any) {
  const { user, signOut } = useAuth();

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.welcome}>Добро пожаловать, {user?.username}!</Text>
        <TouchableOpacity style={styles.logoutButton} onPress={signOut}>
          <Text style={styles.logoutText}>Выйти</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.menuGrid}>
        <TouchableOpacity 
          style={styles.menuCard}
          onPress={() => navigation.navigate('Workouts')}>
          <Text style={styles.menuTitle}>💪 Тренировки</Text>
          <Text style={styles.menuDesc}>Добавляй и отслеживай тренировки</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.menuCard}
          onPress={() => navigation.navigate('Nutrition')}>
          <Text style={styles.menuTitle}>🍎 Питание</Text>
          <Text style={styles.menuDesc}>Следи за калориями и БЖУ</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.menuCard}
          onPress={() => navigation.navigate('Profile')}>
          <Text style={styles.menuTitle}>👤 Профиль</Text>
          <Text style={styles.menuDesc}>Твои данные и статистика</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: { 
    padding: 20, 
    backgroundColor: '#fff',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  welcome: { fontSize: 18, fontWeight: 'bold' },
  logoutButton: { padding: 10, backgroundColor: '#ff4444', borderRadius: 8 },
  logoutText: { color: '#fff', fontWeight: 'bold' },
  menuGrid: { padding: 20 },
  menuCard: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  menuTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 8 },
  menuDesc: { fontSize: 14, color: '#666' },
});