import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, Button, StyleSheet, Alert, TouchableOpacity } from 'react-native';
import { workoutsApi, Workout } from '../api/workouts';

export default function WorkoutListScreen() {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadWorkouts();
  }, []);

  const loadWorkouts = async () => {
    try {
      const response = await workoutsApi.getAll();
      setWorkouts(response.data);
    } catch (error) {
      console.error(error);
      Alert.alert('Ошибка', 'Не удалось загрузить тренировки');
    } finally {
      setLoading(false);
    }
  };

  const addDemoWorkout = async () => {
    try {
      await workoutsApi.create({
        name: 'Тренировка ' + new Date().toLocaleDateString(),
        duration: 60,
        notes: 'Демо тренировка',
      });
      loadWorkouts(); // Перезагружаем список
    } catch (error) {
      Alert.alert('Ошибка', 'Не удалось создать тренировку');
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <Text>Загрузка...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={workouts}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.card}>
            <Text style={styles.title}>{item.name}</Text>
            <Text>Дата: {new Date(item.date).toLocaleDateString()}</Text>
            <Text>Длительность: {item.duration} мин</Text>
            <Text>Калории: {item.calories_burned}</Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={<Text style={styles.empty}>Нет тренировок. Нажмите "+" чтобы добавить</Text>}
      />
      <Button title="+ Добавить демо-тренировку" onPress={addDemoWorkout} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  card: { backgroundColor: '#f0f0f0', padding: 16, marginBottom: 12, borderRadius: 8 },
  title: { fontSize: 18, fontWeight: 'bold', marginBottom: 8 },
  empty: { textAlign: 'center', marginTop: 50, color: '#888' },
});