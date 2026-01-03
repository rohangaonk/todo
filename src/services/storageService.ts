// SQLite storage service
import * as SQLite from 'expo-sqlite';
import { Todo, TodoRow, Priority, RepeatType } from '../types/todo.types';
import { DB_NAME } from '../utils/constants';

let db: SQLite.SQLiteDatabase | null = null;

/**
 * Initialize the database and create tables
 */
export async function initDatabase(): Promise<void> {
  db = await SQLite.openDatabaseAsync(DB_NAME);
  
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS todos (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT,
      priority TEXT NOT NULL,
      time TEXT NOT NULL,
      repeatType TEXT NOT NULL,
      isActive INTEGER NOT NULL DEFAULT 1,
      missedCount INTEGER NOT NULL DEFAULT 0,
      lastNotificationDate TEXT,
      createdAt TEXT NOT NULL,
      nextScheduledTime TEXT NOT NULL
    );
  `);
}

/**
 * Get database instance (initializes if needed)
 */
async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!db) {
    await initDatabase();
  }
  return db!;
}

/**
 * Convert a database row to a Todo object
 */
function rowToTodo(row: TodoRow): Todo {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    priority: row.priority as Priority,
    time: row.time,
    repeatType: row.repeatType as RepeatType,
    isActive: row.isActive === 1,
    missedCount: row.missedCount,
    lastNotificationDate: row.lastNotificationDate,
    createdAt: row.createdAt,
    nextScheduledTime: row.nextScheduledTime,
  };
}

/**
 * Get all todos from the database
 */
export async function getAllTodos(): Promise<Todo[]> {
  const database = await getDb();
  const rows = await database.getAllAsync<TodoRow>('SELECT * FROM todos ORDER BY nextScheduledTime ASC');
  return rows.map(rowToTodo);
}

/**
 * Get a single todo by ID
 */
export async function getTodoById(id: string): Promise<Todo | null> {
  const database = await getDb();
  const row = await database.getFirstAsync<TodoRow>('SELECT * FROM todos WHERE id = ?', [id]);
  return row ? rowToTodo(row) : null;
}

/**
 * Get all active todos
 */
export async function getActiveTodos(): Promise<Todo[]> {
  const database = await getDb();
  const rows = await database.getAllAsync<TodoRow>(
    'SELECT * FROM todos WHERE isActive = 1 ORDER BY nextScheduledTime ASC'
  );
  return rows.map(rowToTodo);
}

/**
 * Get all stale (inactive) todos
 */
export async function getStaleTodos(): Promise<Todo[]> {
  const database = await getDb();
  const rows = await database.getAllAsync<TodoRow>(
    'SELECT * FROM todos WHERE isActive = 0 ORDER BY nextScheduledTime ASC'
  );
  return rows.map(rowToTodo);
}

/**
 * Insert a new todo
 */
export async function insertTodo(todo: Todo): Promise<void> {
  const database = await getDb();
  
  await database.runAsync(
    `INSERT INTO todos (id, title, description, priority, time, repeatType, isActive, missedCount, lastNotificationDate, createdAt, nextScheduledTime)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      todo.id,
      todo.title,
      todo.description,
      todo.priority,
      todo.time,
      todo.repeatType,
      todo.isActive ? 1 : 0,
      todo.missedCount,
      todo.lastNotificationDate,
      todo.createdAt,
      todo.nextScheduledTime,
    ]
  );
}

/**
 * Update an existing todo
 */
export async function updateTodo(todo: Todo): Promise<void> {
  const database = await getDb();
  
  await database.runAsync(
    `UPDATE todos SET 
      title = ?, 
      description = ?, 
      priority = ?, 
      time = ?, 
      repeatType = ?, 
      isActive = ?, 
      missedCount = ?, 
      lastNotificationDate = ?, 
      nextScheduledTime = ?
     WHERE id = ?`,
    [
      todo.title,
      todo.description,
      todo.priority,
      todo.time,
      todo.repeatType,
      todo.isActive ? 1 : 0,
      todo.missedCount,
      todo.lastNotificationDate,
      todo.nextScheduledTime,
      todo.id,
    ]
  );
}

/**
 * Delete a todo by ID
 */
export async function deleteTodo(id: string): Promise<void> {
  const database = await getDb();
  await database.runAsync('DELETE FROM todos WHERE id = ?', [id]);
}

/**
 * Update a todo's stale status
 */
export async function updateTodoStaleStatus(
  id: string, 
  isActive: boolean, 
  missedCount: number, 
  lastNotificationDate: string | null
): Promise<void> {
  const database = await getDb();
  
  await database.runAsync(
    `UPDATE todos SET isActive = ?, missedCount = ?, lastNotificationDate = ? WHERE id = ?`,
    [isActive ? 1 : 0, missedCount, lastNotificationDate, id]
  );
}

/**
 * Update next scheduled time for a todo
 */
export async function updateNextScheduledTime(id: string, nextScheduledTime: string): Promise<void> {
  const database = await getDb();
  
  await database.runAsync(
    `UPDATE todos SET nextScheduledTime = ?, missedCount = 0 WHERE id = ?`,
    [nextScheduledTime, id]
  );
}
