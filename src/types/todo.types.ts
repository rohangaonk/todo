// Todo type definitions

export type Priority = 'low' | 'medium' | 'high';

export type RepeatType = 'none' | 'daily' | 'weekly' | 'monthly' | 'yearly' | '1hr' | '4hr';

export interface Todo {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  time: string; // ISO 8601 format datetime
  repeatType: RepeatType;
  isActive: boolean;
  missedCount: number;
  lastNotificationDate: string | null; // ISO 8601 format date (YYYY-MM-DD)
  createdAt: string; // ISO 8601 format datetime
  nextScheduledTime: string; // ISO 8601 format datetime
}

export interface TodoFormData {
  title: string;
  description: string;
  priority: Priority;
  time: Date;
  repeatType: RepeatType;
}

export interface TodoRow {
  id: string;
  title: string;
  description: string;
  priority: string;
  time: string;
  repeatType: string;
  isActive: number; // SQLite stores booleans as 0/1
  missedCount: number;
  lastNotificationDate: string | null;
  createdAt: string;
  nextScheduledTime: string;
}
