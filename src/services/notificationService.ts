// Notification service
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { Todo } from '../types/todo.types';
import { PRIORITY_LABELS } from '../utils/constants';

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

/**
 * Request notification permissions
 */
export async function requestNotificationPermissions(): Promise<boolean> {
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  
  let finalStatus = existingStatus;
  
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    console.log('Notification permissions not granted');
    return false;
  }

  // Android-specific: Create notification channel
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('todos', {
      name: 'Todo Reminders',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#4f46e5',
    });

    await Notifications.setNotificationChannelAsync('todos-high', {
      name: 'High Priority Todos',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250, 250, 250],
      lightColor: '#ef4444',
    });
  }

  return true;
}

/**
 * Schedule a notification for a todo
 */
export async function scheduleNotification(todo: Todo): Promise<string | null> {
  try {
    const scheduledTime = new Date(todo.nextScheduledTime);
    
    // Don't schedule if time is in the past
    if (scheduledTime <= new Date()) {
      console.log('Skipping notification - time is in the past');
      return null;
    }

    const trigger: Notifications.DateTriggerInput = {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: scheduledTime,
    };

    const channelId = todo.priority === 'high' ? 'todos-high' : 'todos';
    
    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: `${PRIORITY_LABELS[todo.priority]} Priority: ${todo.title}`,
        body: todo.description.length > 100 
          ? todo.description.substring(0, 100) + '...' 
          : todo.description,
        data: { 
          todoId: todo.id,
          action: 'view',
        },
        categoryIdentifier: 'todo-actions',
        ...(Platform.OS === 'android' && { channelId }),
      },
      trigger,
    });

    console.log('Scheduled notification:', notificationId, 'for:', scheduledTime);
    return notificationId;
  } catch (error) {
    console.error('Error scheduling notification:', error);
    return null;
  }
}

/**
 * Cancel a scheduled notification
 */
export async function cancelNotification(notificationId: string): Promise<void> {
  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
    console.log('Cancelled notification:', notificationId);
  } catch (error) {
    console.error('Error cancelling notification:', error);
  }
}

/**
 * Cancel all scheduled notifications for a todo
 * Since we use todoId as identifier, we need to find and cancel matching notifications
 */
export async function cancelAllNotificationsForTodo(todoId: string): Promise<void> {
  try {
    const scheduledNotifications = await Notifications.getAllScheduledNotificationsAsync();
    
    for (const notification of scheduledNotifications) {
      const data = notification.content.data as { todoId?: string } | undefined;
      if (data?.todoId === todoId) {
        await Notifications.cancelScheduledNotificationAsync(notification.identifier);
        console.log('Cancelled notification for todo:', todoId);
      }
    }
  } catch (error) {
    console.error('Error cancelling notifications for todo:', error);
  }
}

/**
 * Setup notification action categories (for the Finish button)
 */
export async function setupNotificationCategories(): Promise<void> {
  await Notifications.setNotificationCategoryAsync('todo-actions', [
    {
      identifier: 'finish',
      buttonTitle: '✓ Finish',
      options: {
        opensAppToForeground: false,
      },
    },
  ]);
}

/**
 * Get all scheduled notifications (for debugging)
 */
export async function getAllScheduledNotifications(): Promise<Notifications.NotificationRequest[]> {
  return await Notifications.getAllScheduledNotificationsAsync();
}

/**
 * Dismiss a notification from the notification tray
 */
export async function dismissNotification(notificationId: string): Promise<void> {
  try {
    await Notifications.dismissNotificationAsync(notificationId);
  } catch (error) {
    console.error('Error dismissing notification:', error);
  }
}
