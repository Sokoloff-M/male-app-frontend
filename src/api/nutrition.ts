import { api } from './client';

export interface FoodItem {
  id: number;
  name: string;
  calories: number;
  proteins: number;
  fats: number;
  carbs: number;
  quantity: number;
}

export interface Meal {
  id: number;
  meal_type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  date: string;
  total_calories: number;
  total_proteins: number;
  total_fats: number;
  total_carbs: number;
  notes: string;
  food_items: FoodItem[];
}

// Типы приёмов пищи с русскими названиями
export const mealTypeNames = {
  breakfast: 'Завтрак',
  lunch: 'Обед',
  dinner: 'Ужин',
  snack: 'Перекус',
};

export const nutritionApi = {
  // Получить приёмы пищи за конкретную дату
  getByDate: (date: string) => 
    api.get<Meal[]>(`/nutrition/?date=${date}`),
  
  // Создать приём пищи
  createMeal: (data: { meal_type: string; notes?: string }) => 
    api.post<Meal>('/nutrition/', data),
  
  // Обновить приём пищи
  updateMeal: (id: number, data: Partial<Meal>) => 
    api.put<Meal>(`/nutrition/${id}/`, data),
  
  // Удалить приём пищи
  deleteMeal: (id: number) => 
    api.delete(`/nutrition/${id}/`),
  
  // Добавить продукт к приёму
  addFoodItem: (mealId: number, data: Omit<FoodItem, 'id'>) => 
    api.post<FoodItem>(`/nutrition/${mealId}/fooditems/`, data),
  
  // Удалить продукт
  deleteFoodItem: (foodItemId: number) => 
    api.delete(`/nutrition/fooditems/${foodItemId}/`),
};