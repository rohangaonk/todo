// Edit todo screen
import React, { useEffect, useState } from 'react';
import { StyleSheet, View, KeyboardAvoidingView, Platform, ActivityIndicator, Text } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { TodoForm } from '../../src/components/TodoForm';
import { useTodoStore } from '../../src/store/todoStore';
import { TodoFormData, Priority, RepeatType } from '../../src/types/todo.types';
import { getTodoById } from '../../src/services/storageService';

export default function EditTodoScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { updateTodo } = useTodoStore();
  
  const [isLoading, setIsLoading] = useState(true);
  const [initialData, setInitialData] = useState<{
    title: string;
    description: string;
    priority: Priority;
    time: Date;
    repeatType: RepeatType;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadTodo = async () => {
      if (!id) {
        setError('No todo ID provided');
        setIsLoading(false);
        return;
      }

      try {
        const todo = await getTodoById(id);
        
        if (!todo) {
          setError('Todo not found');
          setIsLoading(false);
          return;
        }

        setInitialData({
          title: todo.title,
          description: todo.description,
          priority: todo.priority,
          time: new Date(todo.time),
          repeatType: todo.repeatType,
        });
        setIsLoading(false);
      } catch (err) {
        setError('Failed to load todo');
        setIsLoading(false);
      }
    };

    loadTodo();
  }, [id]);

  const handleSubmit = async (formData: TodoFormData) => {
    if (!id) return;
    await updateTodo(id, formData);
    router.back();
  };

  const handleCancel = () => {
    router.back();
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4f46e5" />
      </View>
    );
  }

  if (error || !initialData) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{error || 'Something went wrong'}</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.content}>
        <TodoForm
          initialData={initialData}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          submitLabel="Save Changes"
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0f0f1a',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0f0f1a',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#ef4444',
    textAlign: 'center',
  },
});
