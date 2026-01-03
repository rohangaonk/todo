// Date utility functions
import {
  addDays,
  addWeeks,
  addMonths,
  addYears,
  addHours,
  format,
  formatDistanceToNow,
  differenceInDays,
  isPast,
  parseISO,
  isValid,
  setHours,
  setMinutes,
  setSeconds,
  setMilliseconds,
  isBefore,
  startOfDay,
} from 'date-fns';
import { RepeatType } from '../types/todo.types';

/**
 * Calculate the next occurrence time based on current time and repeat type
 */
export function calculateNextOccurrence(
  currentTime: string,
  repeatType: RepeatType
): string {
  const current = parseISO(currentTime);
  
  if (!isValid(current)) {
    throw new Error('Invalid date provided');
  }

  let nextDate: Date;

  switch (repeatType) {
    case 'daily':
      nextDate = addDays(current, 1);
      break;
    case 'weekly':
      nextDate = addWeeks(current, 1);
      break;
    case 'monthly':
      nextDate = addMonths(current, 1);
      break;
    case 'yearly':
      nextDate = addYears(current, 1);
      break;
    case '1hr':
      nextDate = addHours(current, 1);
      break;
    case '4hr':
      nextDate = addHours(current, 4);
      break;
    case 'none':
    default:
      nextDate = current;
      break;
  }

  return nextDate.toISOString();
}

/**
 * Calculate the initial next scheduled time for a new todo
 * If the time is in the past, calculate the next valid occurrence
 */
export function calculateInitialNextScheduledTime(
  time: Date,
  repeatType: RepeatType
): string {
  const now = new Date();
  
  // If time is in the future, use it directly
  if (!isBefore(time, now)) {
    return time.toISOString();
  }

  // Time is in the past, calculate next valid occurrence
  let nextTime = time;
  
  // For non-repeating todos, just use the specified time (even if past)
  if (repeatType === 'none') {
    return time.toISOString();
  }

  // For repeating todos, find the next occurrence that's in the future
  while (isBefore(nextTime, now)) {
    const nextTimeISO = calculateNextOccurrence(nextTime.toISOString(), repeatType);
    nextTime = parseISO(nextTimeISO);
  }

  return nextTime.toISOString();
}

/**
 * Format a date for display (e.g., "Today at 3:00 PM", "Tomorrow at 9:00 AM")
 */
export function formatDisplayTime(isoString: string): string {
  const date = parseISO(isoString);
  
  if (!isValid(date)) {
    return 'Invalid date';
  }

  const now = new Date();
  const today = startOfDay(now);
  const tomorrow = addDays(today, 1);
  const dateStart = startOfDay(date);

  const timeStr = format(date, 'h:mm a');

  if (dateStart.getTime() === today.getTime()) {
    return `Today at ${timeStr}`;
  } else if (dateStart.getTime() === tomorrow.getTime()) {
    return `Tomorrow at ${timeStr}`;
  } else {
    return format(date, 'MMM d, yyyy') + ` at ${timeStr}`;
  }
}

/**
 * Get the number of days a todo is overdue
 */
export function getOverdueDays(scheduledTime: string): number {
  const scheduled = parseISO(scheduledTime);
  
  if (!isValid(scheduled)) {
    return 0;
  }

  const now = new Date();
  
  if (!isPast(scheduled)) {
    return 0;
  }

  return differenceInDays(now, scheduled);
}

/**
 * Check if a scheduled time is overdue
 */
export function isOverdue(scheduledTime: string): boolean {
  const scheduled = parseISO(scheduledTime);
  
  if (!isValid(scheduled)) {
    return false;
  }

  return isPast(scheduled);
}

/**
 * Get today's date in YYYY-MM-DD format
 */
export function getTodayDate(): string {
  return format(new Date(), 'yyyy-MM-dd');
}

/**
 * Format a date for relative display (e.g., "2 days ago")
 */
export function formatRelativeTime(isoString: string): string {
  const date = parseISO(isoString);
  
  if (!isValid(date)) {
    return 'Invalid date';
  }

  return formatDistanceToNow(date, { addSuffix: true });
}

/**
 * Get the scheduled date from an ISO string (YYYY-MM-DD)
 */
export function getScheduledDate(isoString: string): string {
  const date = parseISO(isoString);
  
  if (!isValid(date)) {
    return '';
  }

  return format(date, 'yyyy-MM-dd');
}
