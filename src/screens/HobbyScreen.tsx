import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function HobbyScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Вкладка Хобби работает!</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  text: { fontSize: 20 },
});