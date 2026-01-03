// Todo business logic service
import { v4 as uuidv4 } from 'uuid';
import { Todo, TodoFormData } from '../types/todo.types';
import * as storageService from './storageService';
import * as notificationService from './notificationService';
import { 
  calculateNextOccurrence, 
  calculateInitialNextScheduledTime,
  getTodayDate,
  getScheduledDate,
  isOverdue,
} from '../utils/dateUtils';
import { STALE_THRESHOLD } from '../utils/constants';

/**
 * Create a new todo
 */
export async function addTodo(formData: TodoFormData): Promise<Todo> {
  const now = new Date().toISOString();
  const nextScheduledTime = calculateInitialNextScheduledTime(formData.time, formData.repeatType);
  
  const todo: Todo = {
    id: uuidv4(),
    title: formData.title,
    description: formData.description,
    priority: formData.priority,
    time: formData.time.toISOString(),
    repeatType: formData.repeatType,
    isActive: true,
    missedCount: 0,
    lastNotificationDate: null,
    createdAt: now,
    nextScheduledTime,
  };

  // Save to database
  await storageService.insertTodo(todo);
  
  // Schedule notification
  await notificationService.scheduleNotification(todo);
  
  return todo;
}

/**
 * Update an existing todo
 */
export async function editTodo(id: string, formData: TodoFormData): Promise<Todo | null> {
  const existingTodo = await storageService.getTodoById(id);
  
  if (!existingTodo) {
    return null;
  }

  // Cancel existing notifications
  await notificationService.cancelAllNotificationsForTodo(id);
  
  // Calculate new next scheduled time
  const nextScheduledTime = calculateInitialNextScheduledTime(formData.time, formData.repeatType);
  
  const updatedTodo: Todo = {
    ...existingTodo,
    title: formData.title,
    description: formData.description,
    priority: formData.priority,
    time: formData.time.toISOString(),
    repeatType: formData.repeatType,
    nextScheduledTime,
  };

  // Update in database
  await storageService.updateTodo(updatedTodo);
  
  // Schedule new notification
  await notificationService.scheduleNotification(updatedTodo);
  
  return updatedTodo;
}

/**
 * Delete a todo
 */
export async function deleteTodo(id: string): Promise<void> {
  // Cancel all notifications
  await notificationService.cancelAllNotificationsForTodo(id);
  
  // Delete from database
  await storageService.deleteTodo(id);
}

/**
 * Handle the "Finish" action from a notification
 */
export async function handleFinishAction(todoId: string): Promise<void> {
  const todo = await storageService.getTodoById(todoId);
  
  if (!todo) {
    console.log('Todo not found:', todoId);
    return;
  }

  if (todo.repeatType === 'none') {
    // Non-repeating todo: delete completely
    await notificationService.cancelAllNotificationsForTodo(todoId);
    await storageService.deleteTodo(todoId);
    console.log('Deleted non-repeating todo:', todoId);
  } else {
    // Repeating todo: schedule next occurrence
    const nextTime = calculateNextOccurrence(todo.nextScheduledTime, todo.repeatType);
    
    const updatedTodo: Todo = {
      ...todo,
      nextScheduledTime: nextTime,
      missedCount: 0,
      lastNotificationDate: getTodayDate(),
    };
    
    await storageService.updateTodo(updatedTodo);
    await notificationService.scheduleNotification(updatedTodo);
    console.log('Scheduled next occurrence for:', todoId, 'at:', nextTime);
  }
}

/**
 * Check all todos for stale status (run on app foreground)
 */
export async function checkStaleTodos(): Promise<Todo[]> {
  const todos = await storageService.getActiveTodos();
  const today = getTodayDate();
  const updatedTodos: Todo[] = [];
  
  for (const todo of todos) {
    // Skip if not overdue
    if (!isOverdue(todo.nextScheduledTime)) {
      updatedTodos.push(todo);
      continue;
    }
    
    const scheduledDate = getScheduledDate(todo.nextScheduledTime);
    
    // If we haven't already counted today's miss
    if (todo.lastNotificationDate !== today && scheduledDate < today) {
      const newMissedCount = todo.missedCount + 1;
      
      if (newMissedCount >= STALE_THRESHOLD) {
        // Mark as stale
        await storageService.updateTodoStaleStatus(todo.id, false, newMissedCount, today);
        await notificationService.cancelAllNotificationsForTodo(todo.id);
        
        updatedTodos.push({
          ...todo,
          isActive: false,
          missedCount: newMissedCount,
          lastNotificationDate: today,
        });
        console.log('Marked todo as stale:', todo.id);
      } else {
        // Just increment missed count
        await storageService.updateTodoStaleStatus(todo.id, true, newMissedCount, today);
        
        updatedTodos.push({
          ...todo,
          missedCount: newMissedCount,
          lastNotificationDate: today,
        });
        console.log('Incremented missed count for:', todo.id, 'to:', newMissedCount);
      }
    } else {
      updatedTodos.push(todo);
    }
  }
  
  return updatedTodos;
}

/**
 * Reactivate a stale todo
 */
export async function reactivateTodo(id: string): Promise<Todo | null> {
  const todo = await storageService.getTodoById(id);
  
  if (!todo || todo.isActive) {
    return null;
  }

  // Calculate new next scheduled time from now
  const now = new Date();
  const originalTime = new Date(todo.time);
  
  // Keep the same time of day but find next valid occurrence
  const targetTime = new Date(now);
  targetTime.setHours(originalTime.getHours());
  targetTime.setMinutes(originalTime.getMinutes());
  targetTime.setSeconds(0);
  targetTime.setMilliseconds(0);
  
  // If target time is in the past today, move to next occurrence
  const nextScheduledTime = calculateInitialNextScheduledTime(targetTime, todo.repeatType);
  
  const updatedTodo: Todo = {
    ...todo,
    isActive: true,
    missedCount: 0,
    lastNotificationDate: null,
    nextScheduledTime,
  };
  
  await storageService.updateTodo(updatedTodo);
  await notificationService.scheduleNotification(updatedTodo);
  
  console.log('Reactivated todo:', id, 'next scheduled:', nextScheduledTime);
  
  return updatedTodo;
}

/**
 * Get all todos (for initial load)
 */
export async function getAllTodos(): Promise<Todo[]> {
  return await storageService.getAllTodos();
}
