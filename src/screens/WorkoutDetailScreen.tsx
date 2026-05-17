import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function WorkoutsListScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>💪 Тренировки</Text>
      <Text style={styles.subtitle}>Список тренировок (в разработке)</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  title: { fontSize: 28, fontWeight: 'bold', marginBottom: 10 },
  subtitle: { fontSize: 16, color: '#666', textAlign: 'center' },
});