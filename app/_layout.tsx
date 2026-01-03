// Root layout - handles initialization
import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View, ActivityIndicator, StyleSheet, AppState, AppStateStatus } from 'react-native';
import * as Notifications from 'expo-notifications';
import { useTodoStore } from '../src/store/todoStore';

export default function RootLayout() {
  const { initialize, isLoading, isInitialized, handleFinish, checkStaleTodos } = useTodoStore();

  // Initialize app on mount
  useEffect(() => {
    initialize();
  }, []);

  // Handle notification responses (Finish button)
  useEffect(() => {
    const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
      const { actionIdentifier, notification } = response;
      const data = notification.request.content.data as { todoId?: string };
      
      if (actionIdentifier === 'finish' && data?.todoId) {
        handleFinish(data.todoId);
      }
    });

    return () => subscription.remove();
  }, [handleFinish]);

  // Check stale todos when app comes to foreground
  useEffect(() => {
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      if (nextAppState === 'active') {
        checkStaleTodos();
      }
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);
    return () => subscription.remove();
  }, [checkStaleTodos]);

  // Show loading screen during initialization
  if (!isInitialized) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4f46e5" />
        <StatusBar style="light" />
      </View>
    );
  }

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: '#0f0f1a',
          },
          headerTintColor: '#ffffff',
          headerTitleStyle: {
            fontWeight: '600',
          },
          contentStyle: {
            backgroundColor: '#0f0f1a',
          },
        }}
      >
        <Stack.Screen 
          name="index" 
          options={{ 
            title: 'My Todos',
            headerLargeTitle: true,
          }} 
        />
        <Stack.Screen 
          name="add" 
          options={{ 
            title: 'Add Todo',
            presentation: 'modal',
          }} 
        />
        <Stack.Screen 
          name="edit/[id]" 
          options={{ 
            title: 'Edit Todo',
            presentation: 'modal',
          }} 
        />
      </Stack>
    </>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0f0f1a',
  },
});
