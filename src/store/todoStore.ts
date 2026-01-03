// Zustand store for todo state management
import { create } from 'zustand';
import { Todo, TodoFormData } from '../types/todo.types';
import * as todoService from '../services/todoService';
import { initDatabase } from '../services/storageService';
import { 
  requestNotificationPermissions, 
  setupNotificationCategories 
} from '../services/notificationService';

interface TodoStore {
  // State
  todos: Todo[];
  isLoading: boolean;
  isInitialized: boolean;
  error: string | null;

  // Computed getters
  getActiveTodos: () => Todo[];
  getStaleTodos: () => Todo[];

  // Actions
  initialize: () => Promise<void>;
  loadTodos: () => Promise<void>;
  addTodo: (formData: TodoFormData) => Promise<Todo>;
  updateTodo: (id: string, formData: TodoFormData) => Promise<Todo | null>;
  deleteTodo: (id: string) => Promise<void>;
  reactivateTodo: (id: string) => Promise<Todo | null>;
  handleFinish: (todoId: string) => Promise<void>;
  checkStaleTodos: () => Promise<void>;
}

export const useTodoStore = create<TodoStore>((set, get) => ({
  // Initial state
  todos: [],
  isLoading: false,
  isInitialized: false,
  error: null,

  // Computed: Get active todos sorted by next scheduled time
  getActiveTodos: () => {
    return get().todos
      .filter(todo => todo.isActive)
      .sort((a, b) => 
        new Date(a.nextScheduledTime).getTime() - new Date(b.nextScheduledTime).getTime()
      );
  },

  // Computed: Get stale todos sorted by next scheduled time
  getStaleTodos: () => {
    return get().todos
      .filter(todo => !todo.isActive)
      .sort((a, b) => 
        new Date(a.nextScheduledTime).getTime() - new Date(b.nextScheduledTime).getTime()
      );
  },

  // Initialize the app (database, notifications, load todos)
  initialize: async () => {
    if (get().isInitialized) return;
    
    set({ isLoading: true, error: null });
    
    try {
      // Initialize database
      await initDatabase();
      
      // Request notification permissions
      await requestNotificationPermissions();
      
      // Setup notification categories (for Finish button)
      await setupNotificationCategories();
      
      // Load todos
      const todos = await todoService.getAllTodos();
      
      set({ todos, isLoading: false, isInitialized: true });
      
      // Check for stale todos
      await get().checkStaleTodos();
    } catch (error) {
      console.error('Failed to initialize:', error);
      set({ 
        isLoading: false, 
        error: error instanceof Error ? error.message : 'Failed to initialize app' 
      });
    }
  },

  // Load todos from database
  loadTodos: async () => {
    set({ isLoading: true, error: null });
    
    try {
      const todos = await todoService.getAllTodos();
      set({ todos, isLoading: false });
    } catch (error) {
      console.error('Failed to load todos:', error);
      set({ 
        isLoading: false, 
        error: error instanceof Error ? error.message : 'Failed to load todos' 
      });
    }
  },

  // Add a new todo
  addTodo: async (formData: TodoFormData) => {
    const newTodo = await todoService.addTodo(formData);
    set(state => ({ todos: [...state.todos, newTodo] }));
    return newTodo;
  },

  // Update an existing todo
  updateTodo: async (id: string, formData: TodoFormData) => {
    const updatedTodo = await todoService.editTodo(id, formData);
    
    if (updatedTodo) {
      set(state => ({
        todos: state.todos.map(todo => 
          todo.id === id ? updatedTodo : todo
        ),
      }));
    }
    
    return updatedTodo;
  },

  // Delete a todo
  deleteTodo: async (id: string) => {
    await todoService.deleteTodo(id);
    set(state => ({
      todos: state.todos.filter(todo => todo.id !== id),
    }));
  },

  // Reactivate a stale todo
  reactivateTodo: async (id: string) => {
    const updatedTodo = await todoService.reactivateTodo(id);
    
    if (updatedTodo) {
      set(state => ({
        todos: state.todos.map(todo => 
          todo.id === id ? updatedTodo : todo
        ),
      }));
    }
    
    return updatedTodo;
  },

  // Handle finish action from notification
  handleFinish: async (todoId: string) => {
    const todo = get().todos.find(t => t.id === todoId);
    
    if (!todo) return;
    
    await todoService.handleFinishAction(todoId);
    
    // Reload todos to reflect changes
    await get().loadTodos();
  },

  // Check for stale todos and update state
  checkStaleTodos: async () => {
    try {
      await todoService.checkStaleTodos();
      // Reload todos to get updated state
      const todos = await todoService.getAllTodos();
      set({ todos });
    } catch (error) {
      console.error('Failed to check stale todos:', error);
    }
  },
}));
