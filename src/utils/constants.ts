// App constants

export const PRIORITY_COLORS = {
  high: '#ef4444',    // Red
  medium: '#f59e0b',  // Yellow/Amber
  low: '#22c55e',     // Green
} as const;

export const PRIORITY_LABELS = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
} as const;

export const REPEAT_LABELS = {
  none: 'Once',
  daily: 'Daily',
  weekly: 'Weekly',
  monthly: 'Monthly',
  yearly: 'Yearly',
  '1hr': 'Every Hour',
  '4hr': 'Every 4 Hours',
} as const;

export const REPEAT_ICONS = {
  none: '🔔',
  daily: '📅',
  weekly: '📆',
  monthly: '🗓️',
  yearly: '🎂',
  '1hr': '⏰',
  '4hr': '⏰',
} as const;

// Stale threshold: 3 consecutive missed notifications
export const STALE_THRESHOLD = 3;

// Database name
export const DB_NAME = 'todos.db';
