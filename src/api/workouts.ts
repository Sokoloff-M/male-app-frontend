import { api } from './client';

export interface Exercise {
  id: number;
  name: string;
  sets: number;
  reps: number;
  weight?: number;
}

export interface Workout {
  id: number;
  name: string;
  date: string;
  duration: number;
  calories_burned: number;
  notes: string;
  exercises: Exercise[];
}

export const workoutsApi = {
  // Получить все тренировки
  getAll: () => api.get<Workout[]>('/workouts/'),
  
  // Получить одну тренировку
  getOne: (id: number) => api.get<Workout>(`/workouts/${id}/`),
  
  // Создать тренировку
  create: (data: Partial<Workout>) => api.post<Workout>('/workouts/', data),
  
  // Обновить тренировку
  update: (id: number, data: Partial<Workout>) => api.put<Workout>(`/workouts/${id}/`, data),
  
  // Удалить тренировку
  delete: (id: number) => api.delete(`/workouts/${id}/`),
  
  // Добавить упражнение к тренировке
  addExercise: (workoutId: number, data: Partial<Exercise>) => 
    api.post<Exercise>(`/workouts/${workoutId}/exercises/`, data),
};