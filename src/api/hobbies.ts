import { api } from './client';

export interface Hobby {
  id: number;
  name: string;
  category: 'book' | 'movie' | 'game' | 'sport' | 'other';
  status: 'plan' | 'in_progress' | 'completed';
  priority: 'low' | 'medium' | 'high';
  notes?: string;
  created_at: string;
  completed_at?: string;
  logs?: HobbyLog[];
}

export interface HobbyLog {
  id: number;
  hobby_id: number;
  date: string;
  duration_minutes: number;
  notes?: string;
}

export const categoryNames = {
  book: '📚 Книга',
  movie: '🎬 Фильм',
  game: '🎮 Игра',
  sport: '🏃 Спорт',
  other: '✨ Другое',
};

export const statusNames = {
  plan: '📝 В планах',
  in_progress: '🔄 В процессе',
  completed: '✅ Завершено',
};

export const priorityNames = {
  low: '🟢 Низкий',
  medium: '🟡 Средний',
  high: '🔴 Высокий',
};

export const hobbiesApi = {
  // Получить все хобби
  getAll: () => api.get<Hobby[]>('/hobbies/'),
  
  // Создать хобби
  create: (data: Partial<Hobby>) => api.post<Hobby>('/hobbies/', data),
  
  // Обновить хобби
  update: (id: number, data: Partial<Hobby>) => api.put<Hobby>(`/hobbies/${id}/`, data),
  
  // Удалить хобби
  delete: (id: number) => api.delete(`/hobbies/${id}/`),
  
  // Получить логи по хобби
  getLogs: (hobbyId: number) => api.get<HobbyLog[]>(`/hobbies/${hobbyId}/logs/`),
  
  // Добавить лог (прогресс)
  addLog: (hobbyId: number, data: Partial<HobbyLog>) => 
    api.post<HobbyLog>(`/hobbies/${hobbyId}/logs/`, data),
};