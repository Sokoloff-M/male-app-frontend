import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  Alert, TextInput, Modal, ScrollView, ActivityIndicator
} from 'react-native';
import { nutritionApi, Meal, FoodItem, mealTypeNames } from '../api/nutrition';

// Расширенный тип для отображения
type MealWithExpanded = Meal & { expanded: boolean };

export default function NutritionScreen() {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [meals, setMeals] = useState<MealWithExpanded[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedMealId, setSelectedMealId] = useState<number | null>(null);
  
  // Форма для добавления продукта
  const [productForm, setProductForm] = useState({
    name: '',
    calories: '',
    proteins: '',
    fats: '',
    carbs: '',
    quantity: '1',
  });
  
  // Форма для нового приёма пищи
  const [newMealType, setNewMealType] = useState<string>('breakfast');

  // Загрузка данных при смене даты
  useEffect(() => {
    loadMeals();
  }, [selectedDate]);

  const loadMeals = async () => {
    setLoading(true);
    try {
      const response = await nutritionApi.getByDate(selectedDate);
      // Добавляем поле expanded для каждого приёма
      const mealsWithExpanded = response.data.map(meal => ({ ...meal, expanded: false }));
      setMeals(mealsWithExpanded);
    } catch (error) {
      console.error(error);
      Alert.alert('Ошибка', 'Не удалось загрузить данные питания');
    } finally {
      setLoading(false);
    }
  };

  // Создать приём пищи
  const createMeal = async () => {
    try {
      await nutritionApi.createMeal({ meal_type: newMealType });
      loadMeals();
      Alert.alert('Успех', 'Приём пищи добавлен');
    } catch (error) {
      Alert.alert('Ошибка', 'Не удалось добавить приём пищи');
    }
  };

  // Добавить продукт
  const addProduct = async () => {
    if (!selectedMealId) return;
    
    const productData = {
      name: productForm.name,
      calories: parseInt(productForm.calories) || 0,
      proteins: parseInt(productForm.proteins) || 0,
      fats: parseInt(productForm.fats) || 0,
      carbs: parseInt(productForm.carbs) || 0,
      quantity: parseFloat(productForm.quantity) || 1,
    };
    
    if (!productData.name) {
      Alert.alert('Ошибка', 'Введите название продукта');
      return;
    }
    
    try {
      await nutritionApi.addFoodItem(selectedMealId, productData);
      setModalVisible(false);
      setProductForm({ name: '', calories: '', proteins: '', fats: '', carbs: '', quantity: '1' });
      loadMeals();
    } catch (error) {
      Alert.alert('Ошибка', 'Не удалось добавить продукт');
    }
  };

  // Удалить продукт
  const deleteFoodItem = async (foodItemId: number, mealId: number) => {
    Alert.alert(
      'Удаление',
      'Вы уверены?',
      [
        { text: 'Отмена', style: 'cancel' },
        {
          text: 'Удалить',
          style: 'destructive',
          onPress: async () => {
            try {
              await nutritionApi.deleteFoodItem(foodItemId);
              loadMeals();
            } catch (error) {
              Alert.alert('Ошибка', 'Не удалось удалить');
            }
          }
        }
      ]
    );
  };

  // Суммировать итоги за день
  const dailyTotals = meals.reduce(
    (acc, meal) => ({
      calories: acc.calories + meal.total_calories,
      proteins: acc.proteins + meal.total_proteins,
      fats: acc.fats + meal.total_fats,
      carbs: acc.carbs + meal.total_carbs,
    }),
    { calories: 0, proteins: 0, fats: 0, carbs: 0 }
  );

  // Проверка, все ли приёмы созданы
  const existingMealTypes = meals.map(m => m.meal_type);
  const missingMealTypes = Object.keys(mealTypeNames).filter(
    type => !existingMealTypes.includes(type as any)
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Шапка с датой и итогами */}
      <View style={styles.header}>
        <Text style={styles.date}>{selectedDate}</Text>
        <View style={styles.totals}>
          <Text style={styles.totalText}>🔥 {dailyTotals.calories} ккал</Text>
          <Text style={styles.totalText}>🥩 {dailyTotals.proteins} г</Text>
          <Text style={styles.totalText}>🍚 {dailyTotals.carbs} г</Text>
        </View>
      </View>

      {/* Список приёмов пищи */}
      <FlatList
        data={meals}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item: meal }) => (
          <View style={styles.mealCard}>
            <TouchableOpacity
              style={styles.mealHeader}
              onPress={() => {
                setMeals(prev => prev.map(m => 
                  m.id === meal.id ? { ...m, expanded: !m.expanded } : m
                ));
              }}
            >
              <Text style={styles.mealTitle}>{mealTypeNames[meal.meal_type]}</Text>
              <Text style={styles.mealTotal}>{meal.total_calories} ккал</Text>
            </TouchableOpacity>
            
            {meal.expanded && (
              <View style={styles.mealContent}>
                {meal.food_items.length === 0 ? (
                  <Text style={styles.emptyText}>Нет продуктов</Text>
                ) : (
                  meal.food_items.map((food) => (
                    <View key={food.id} style={styles.foodItem}>
                      <View style={styles.foodInfo}>
                        <Text style={styles.foodName}>{food.name}</Text>
                        <Text style={styles.foodDetails}>
                          {food.calories} ккал | Б: {food.proteins} Ж: {food.fats} У: {food.carbs}
                        </Text>
                      </View>
                      <View style={styles.foodActions}>
                        <Text style={styles.foodQuantity}>x{food.quantity}</Text>
                        <TouchableOpacity onPress={() => deleteFoodItem(food.id, meal.id)}>
                          <Text style={styles.deleteBtn}>🗑️</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  ))
                )}
                <TouchableOpacity
                  style={styles.addProductBtn}
                  onPress={() => {
                    setSelectedMealId(meal.id);
                    setModalVisible(true);
                  }}
                >
                  <Text style={styles.addProductText}>+ Добавить продукт</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
        ListFooterComponent={
          missingMealTypes.length > 0 ? (
            <View style={styles.footer}>
              <Text style={styles.footerTitle}>Добавить приём пищи:</Text>
              <View style={styles.missingButtons}>
                {missingMealTypes.map(type => (
                  <TouchableOpacity
                    key={type}
                    style={styles.missingBtn}
                    onPress={() => {
                      setNewMealType(type);
                      createMeal();
                    }}
                  >
                    <Text style={styles.missingBtnText}>{mealTypeNames[type as keyof typeof mealTypeNames]}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          ) : (
            <Text style={styles.completeText}>✓ Все приёмы пищи добавлены на сегодня</Text>
          )
        }
      />

      {/* Модальное окно добавления продукта */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Добавить продукт</Text>
            
            <TextInput
              style={styles.input}
              placeholder="Название продукта"
              value={productForm.name}
              onChangeText={(text) => setProductForm({ ...productForm, name: text })}
            />
            
            <TextInput
              style={styles.input}
              placeholder="Калории"
              keyboardType="numeric"
              value={productForm.calories}
              onChangeText={(text) => setProductForm({ ...productForm, calories: text })}
            />
            
            <View style={styles.row}>
              <TextInput
                style={[styles.input, styles.halfInput]}
                placeholder="Белки (г)"
                keyboardType="numeric"
                value={productForm.proteins}
                onChangeText={(text) => setProductForm({ ...productForm, proteins: text })}
              />
              <TextInput
                style={[styles.input, styles.halfInput]}
                placeholder="Жиры (г)"
                keyboardType="numeric"
                value={productForm.fats}
                onChangeText={(text) => setProductForm({ ...productForm, fats: text })}
              />
            </View>
            
            <View style={styles.row}>
              <TextInput
                style={[styles.input, styles.halfInput]}
                placeholder="Углеводы (г)"
                keyboardType="numeric"
                value={productForm.carbs}
                onChangeText={(text) => setProductForm({ ...productForm, carbs: text })}
              />
              <TextInput
                style={[styles.input, styles.halfInput]}
                placeholder="Кол-во"
                keyboardType="numeric"
                value={productForm.quantity}
                onChangeText={(text) => setProductForm({ ...productForm, quantity: text })}
              />
            </View>
            
            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalVisible(false)}>
                <Text style={styles.cancelBtnText}>Отмена</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={addProduct}>
                <Text style={styles.saveBtnText}>Добавить</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { backgroundColor: '#fff', padding: 16, borderBottomWidth: 1, borderBottomColor: '#e0e0e0' },
  date: { fontSize: 20, fontWeight: 'bold', marginBottom: 8 },
  totals: { flexDirection: 'row', justifyContent: 'space-between' },
  totalText: { fontSize: 14, color: '#666' },
  mealCard: { backgroundColor: '#fff', marginHorizontal: 16, marginTop: 12, borderRadius: 12, overflow: 'hidden' },
  mealHeader: { flexDirection: 'row', justifyContent: 'space-between', padding: 16, backgroundColor: '#fff' },
  mealTitle: { fontSize: 18, fontWeight: '600' },
  mealTotal: { fontSize: 16, color: '#4CAF50' },
  mealContent: { padding: 16, paddingTop: 0, borderTopWidth: 1, borderTopColor: '#f0f0f0' },
  foodItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  foodInfo: { flex: 1 },
  foodName: { fontSize: 16, fontWeight: '500' },
  foodDetails: { fontSize: 12, color: '#888', marginTop: 2 },
  foodActions: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  foodQuantity: { fontSize: 14, color: '#666' },
  deleteBtn: { fontSize: 20, padding: 4 },
  emptyText: { textAlign: 'center', color: '#999', paddingVertical: 16 },
  addProductBtn: { marginTop: 12, paddingVertical: 10, alignItems: 'center' },
  addProductText: { color: '#4CAF50', fontWeight: '500' },
  footer: { margin: 16, padding: 16, backgroundColor: '#fff', borderRadius: 12 },
  footerTitle: { fontSize: 16, fontWeight: '500', marginBottom: 12 },
  missingButtons: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  missingBtn: { backgroundColor: '#e0e0e0', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  missingBtnText: { fontWeight: '500' },
  completeText: { textAlign: 'center', color: '#4CAF50', margin: 16, padding: 12 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { backgroundColor: '#fff', borderRadius: 12, padding: 20, width: '90%', maxWidth: 400 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 16, textAlign: 'center' },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12, marginBottom: 12 },
  row: { flexDirection: 'row', gap: 12 },
  halfInput: { flex: 1 },
  modalButtons: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 16 },
  cancelBtn: { flex: 1, padding: 12, alignItems: 'center', marginRight: 8, backgroundColor: '#f0f0f0', borderRadius: 8 },
  cancelBtnText: { color: '#666' },
  saveBtn: { flex: 1, padding: 12, alignItems: 'center', marginLeft: 8, backgroundColor: '#4CAF50', borderRadius: 8 },
  saveBtnText: { color: '#fff', fontWeight: 'bold' },
});