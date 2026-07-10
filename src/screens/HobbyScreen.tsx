import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  Alert, TextInput, Modal, ActivityIndicator, ScrollView,
} from 'react-native';
import {
  hobbiesApi, Hobby, HobbyLog,
  categoryNames, statusNames, priorityNames,
} from '../api/hobbies';

type HobbyWithExpanded = Hobby & { expanded: boolean };

const CATEGORIES = Object.keys(categoryNames) as Array<keyof typeof categoryNames>;
const STATUSES = Object.keys(statusNames) as Array<keyof typeof statusNames>;
const PRIORITIES = Object.keys(priorityNames) as Array<keyof typeof priorityNames>;

const defaultForm = {
  name: '',
  category: 'other' as Hobby['category'],
  status: 'plan' as Hobby['status'],
  priority: 'medium' as Hobby['priority'],
  notes: '',
};

export default function HobbyScreen() {
  const [hobbies, setHobbies] = useState<HobbyWithExpanded[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingHobby, setEditingHobby] = useState<Hobby | null>(null);
  const [form, setForm] = useState(defaultForm);
  const [logModalVisible, setLogModalVisible] = useState(false);
  const [selectedHobbyId, setSelectedHobbyId] = useState<number | null>(null);
  const [logForm, setLogForm] = useState({ duration_minutes: '', notes: '' });
  const [filterStatus, setFilterStatus] = useState<Hobby['status'] | 'all'>('all');

  const loadHobbies = useCallback(async () => {
    setLoading(true);
    try {
      const response = await hobbiesApi.getAll();
      setHobbies(response.data.map(h => ({ ...h, expanded: false })));
    } catch (error) {
      console.error(error);
      Alert.alert('Ошибка', 'Не удалось загрузить хобби');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHobbies();
  }, [loadHobbies]);

  const filteredHobbies = filterStatus === 'all'
    ? hobbies
    : hobbies.filter(h => h.status === filterStatus);

  const openCreateModal = () => {
    setEditingHobby(null);
    setForm(defaultForm);
    setModalVisible(true);
  };

  const openEditModal = (hobby: Hobby) => {
    setEditingHobby(hobby);
    setForm({
      name: hobby.name,
      category: hobby.category,
      status: hobby.status,
      priority: hobby.priority,
      notes: hobby.notes || '',
    });
    setModalVisible(true);
  };

  const saveHobby = async () => {
    if (!form.name.trim()) {
      Alert.alert('Ошибка', 'Введите название');
      return;
    }

    try {
      if (editingHobby) {
        await hobbiesApi.update(editingHobby.id, form);
      } else {
        await hobbiesApi.create(form);
      }
      setModalVisible(false);
      loadHobbies();
    } catch (error) {
      Alert.alert('Ошибка', 'Не удалось сохранить хобби');
    }
  };

  const deleteHobby = (id: number) => {
    Alert.alert('Удаление', 'Удалить это хобби?', [
      { text: 'Отмена', style: 'cancel' },
      {
        text: 'Удалить',
        style: 'destructive',
        onPress: async () => {
          try {
            await hobbiesApi.delete(id);
            loadHobbies();
          } catch (error) {
            Alert.alert('Ошибка', 'Не удалось удалить');
          }
        },
      },
    ]);
  };

  const cycleStatus = async (hobby: Hobby) => {
    const order: Hobby['status'][] = ['plan', 'in_progress', 'completed'];
    const next = order[(order.indexOf(hobby.status) + 1) % order.length];
    try {
      await hobbiesApi.update(hobby.id, { status: next });
      loadHobbies();
    } catch (error) {
      Alert.alert('Ошибка', 'Не удалось обновить статус');
    }
  };

  const openLogModal = (hobbyId: number) => {
    setSelectedHobbyId(hobbyId);
    setLogForm({ duration_minutes: '', notes: '' });
    setLogModalVisible(true);
  };

  const addLog = async () => {
    if (!selectedHobbyId) return;
    const duration = parseInt(logForm.duration_minutes, 10) || 0;
    try {
      await hobbiesApi.addLog(selectedHobbyId, {
        duration_minutes: duration,
        notes: logForm.notes,
      });
      setLogModalVisible(false);
      loadHobbies();
    } catch (error) {
      Alert.alert('Ошибка', 'Не удалось добавить запись');
    }
  };

  const stats = {
    total: hobbies.length,
    inProgress: hobbies.filter(h => h.status === 'in_progress').length,
    completed: hobbies.filter(h => h.status === 'completed').length,
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Мои хобби</Text>
        <View style={styles.stats}>
          <Text style={styles.statText}>Всего: {stats.total}</Text>
          <Text style={styles.statText}>В процессе: {stats.inProgress}</Text>
          <Text style={styles.statText}>Завершено: {stats.completed}</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filters}>
          <TouchableOpacity
            style={[styles.filterBtn, filterStatus === 'all' && styles.filterBtnActive]}
            onPress={() => setFilterStatus('all')}
          >
            <Text style={[styles.filterText, filterStatus === 'all' && styles.filterTextActive]}>Все</Text>
          </TouchableOpacity>
          {STATUSES.map(status => (
            <TouchableOpacity
              key={status}
              style={[styles.filterBtn, filterStatus === status && styles.filterBtnActive]}
              onPress={() => setFilterStatus(status)}
            >
              <Text style={[styles.filterText, filterStatus === status && styles.filterTextActive]}>
                {statusNames[status]}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={filteredHobbies}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item: hobby }) => (
          <View style={styles.card}>
            <TouchableOpacity
              style={styles.cardHeader}
              onPress={() => {
                setHobbies(prev => prev.map(h =>
                  h.id === hobby.id ? { ...h, expanded: !h.expanded } : h
                ));
              }}
            >
              <View style={styles.cardTitleRow}>
                <Text style={styles.cardTitle}>{hobby.name}</Text>
                <Text style={styles.categoryBadge}>{categoryNames[hobby.category]}</Text>
              </View>
              <View style={styles.cardMeta}>
                <TouchableOpacity onPress={() => cycleStatus(hobby)}>
                  <Text style={styles.statusText}>{statusNames[hobby.status]}</Text>
                </TouchableOpacity>
                <Text style={styles.priorityText}>{priorityNames[hobby.priority]}</Text>
              </View>
            </TouchableOpacity>

            {hobby.expanded && (
              <View style={styles.cardContent}>
                {hobby.notes ? (
                  <Text style={styles.notes}>{hobby.notes}</Text>
                ) : null}

                <Text style={styles.logsTitle}>Записи прогресса</Text>
                {(hobby.logs || []).length === 0 ? (
                  <Text style={styles.emptyText}>Пока нет записей</Text>
                ) : (
                  (hobby.logs || []).map((log: HobbyLog) => (
                    <View key={log.id} style={styles.logItem}>
                      <Text style={styles.logDate}>{log.date}</Text>
                      <Text style={styles.logDuration}>{log.duration_minutes} мин</Text>
                      {log.notes ? <Text style={styles.logNotes}>{log.notes}</Text> : null}
                    </View>
                  ))
                )}

                <View style={styles.actions}>
                  <TouchableOpacity style={styles.actionBtn} onPress={() => openLogModal(hobby.id)}>
                    <Text style={styles.actionBtnText}>+ Запись</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.actionBtn} onPress={() => openEditModal(hobby)}>
                    <Text style={styles.actionBtnText}>✏️ Изменить</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.actionBtn} onPress={() => deleteHobby(hobby.id)}>
                    <Text style={[styles.actionBtnText, styles.deleteText]}>🗑️</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyList}>Нет хобби. Нажмите «+» чтобы добавить</Text>
        }
      />

      <TouchableOpacity style={styles.fab} onPress={openCreateModal}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      <Modal visible={modalVisible} animationType="slide" transparent onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {editingHobby ? 'Редактировать хобби' : 'Новое хобби'}
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Название"
              value={form.name}
              onChangeText={(text) => setForm({ ...form, name: text })}
            />

            <Text style={styles.label}>Категория</Text>
            <View style={styles.chipRow}>
              {CATEGORIES.map(cat => (
                <TouchableOpacity
                  key={cat}
                  style={[styles.chip, form.category === cat && styles.chipActive]}
                  onPress={() => setForm({ ...form, category: cat })}
                >
                  <Text style={[styles.chipText, form.category === cat && styles.chipTextActive]}>
                    {categoryNames[cat]}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>Статус</Text>
            <View style={styles.chipRow}>
              {STATUSES.map(status => (
                <TouchableOpacity
                  key={status}
                  style={[styles.chip, form.status === status && styles.chipActive]}
                  onPress={() => setForm({ ...form, status })}
                >
                  <Text style={[styles.chipText, form.status === status && styles.chipTextActive]}>
                    {statusNames[status]}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>Приоритет</Text>
            <View style={styles.chipRow}>
              {PRIORITIES.map(priority => (
                <TouchableOpacity
                  key={priority}
                  style={[styles.chip, form.priority === priority && styles.chipActive]}
                  onPress={() => setForm({ ...form, priority })}
                >
                  <Text style={[styles.chipText, form.priority === priority && styles.chipTextActive]}>
                    {priorityNames[priority]}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TextInput
              style={[styles.input, styles.notesInput]}
              placeholder="Заметки (необязательно)"
              value={form.notes}
              onChangeText={(text) => setForm({ ...form, notes: text })}
              multiline
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalVisible(false)}>
                <Text style={styles.cancelBtnText}>Отмена</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={saveHobby}>
                <Text style={styles.saveBtnText}>Сохранить</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={logModalVisible} animationType="slide" transparent onRequestClose={() => setLogModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Запись прогресса</Text>

            <TextInput
              style={styles.input}
              placeholder="Длительность (мин)"
              keyboardType="numeric"
              value={logForm.duration_minutes}
              onChangeText={(text) => setLogForm({ ...logForm, duration_minutes: text })}
            />

            <TextInput
              style={[styles.input, styles.notesInput]}
              placeholder="Заметки"
              value={logForm.notes}
              onChangeText={(text) => setLogForm({ ...logForm, notes: text })}
              multiline
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setLogModalVisible(false)}>
                <Text style={styles.cancelBtnText}>Отмена</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={addLog}>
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
  headerTitle: { fontSize: 22, fontWeight: 'bold', marginBottom: 8 },
  stats: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  statText: { fontSize: 13, color: '#666' },
  filters: { flexDirection: 'row' },
  filterBtn: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 16, backgroundColor: '#eee', marginRight: 8 },
  filterBtnActive: { backgroundColor: '#2196F3' },
  filterText: { fontSize: 13, color: '#555' },
  filterTextActive: { color: '#fff', fontWeight: '600' },
  card: { backgroundColor: '#fff', marginHorizontal: 16, marginTop: 12, borderRadius: 12, overflow: 'hidden' },
  cardHeader: { padding: 16 },
  cardTitleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  cardTitle: { fontSize: 18, fontWeight: '600', flex: 1 },
  categoryBadge: { fontSize: 12, color: '#666', marginLeft: 8 },
  cardMeta: { flexDirection: 'row', justifyContent: 'space-between' },
  statusText: { fontSize: 14, color: '#2196F3' },
  priorityText: { fontSize: 14, color: '#888' },
  cardContent: { padding: 16, paddingTop: 0, borderTopWidth: 1, borderTopColor: '#f0f0f0' },
  notes: { fontSize: 14, color: '#666', marginBottom: 12, fontStyle: 'italic' },
  logsTitle: { fontSize: 14, fontWeight: '600', marginBottom: 8, color: '#444' },
  logItem: { paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  logDate: { fontSize: 13, color: '#888' },
  logDuration: { fontSize: 15, fontWeight: '500' },
  logNotes: { fontSize: 13, color: '#666', marginTop: 2 },
  emptyText: { textAlign: 'center', color: '#999', paddingVertical: 8 },
  actions: { flexDirection: 'row', marginTop: 12, gap: 12 },
  actionBtn: { paddingVertical: 8, paddingHorizontal: 12, backgroundColor: '#f0f0f0', borderRadius: 8 },
  actionBtnText: { fontSize: 14, color: '#333' },
  deleteText: { color: '#ff4444' },
  emptyList: { textAlign: 'center', color: '#999', marginTop: 40, fontSize: 16 },
  fab: {
    position: 'absolute', right: 24, bottom: 24,
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: '#2196F3', justifyContent: 'center', alignItems: 'center',
    elevation: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25, shadowRadius: 4,
  },
  fabText: { fontSize: 28, color: '#fff', lineHeight: 30 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { backgroundColor: '#fff', borderRadius: 12, padding: 20, width: '90%', maxWidth: 400, maxHeight: '85%' },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 16, textAlign: 'center' },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12, marginBottom: 12 },
  notesInput: { minHeight: 60, textAlignVertical: 'top' },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 8, color: '#444' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, backgroundColor: '#eee' },
  chipActive: { backgroundColor: '#2196F3' },
  chipText: { fontSize: 13, color: '#555' },
  chipTextActive: { color: '#fff', fontWeight: '600' },
  modalButtons: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  cancelBtn: { flex: 1, padding: 12, alignItems: 'center', marginRight: 8, backgroundColor: '#f0f0f0', borderRadius: 8 },
  cancelBtnText: { color: '#666' },
  saveBtn: { flex: 1, padding: 12, alignItems: 'center', marginLeft: 8, backgroundColor: '#2196F3', borderRadius: 8 },
  saveBtnText: { color: '#fff', fontWeight: 'bold' },
});
