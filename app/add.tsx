// Add todo screen
import React from 'react';
import { StyleSheet, View, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { TodoForm } from '../src/components/TodoForm';
import { useTodoStore } from '../src/store/todoStore';
import { TodoFormData } from '../src/types/todo.types';

export default function AddTodoScreen() {
  const router = useRouter();
  const { addTodo } = useTodoStore();

  const handleSubmit = async (formData: TodoFormData) => {
    await addTodo(formData);
    router.back();
  };

  const handleCancel = () => {
    router.back();
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.content}>
        <TodoForm
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          submitLabel="Add Todo"
        />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f0f1a',
  },
  content: {
    flex: 1,
  },
});
