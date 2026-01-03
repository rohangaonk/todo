# Personal Todo App - Complete Specification

## Overview
A personal todo app for Android built with React Native. No server interaction - all data stored locally. Simple UI focused on functionality.

## Tech Stack
- **Framework**: React Native
- **Storage**: AsyncStorage or SQLite (recommend SQLite for better query performance)
- **Notifications**: `react-native-push-notification` and `@react-native-community/push-notification-ios`
- **Background Tasks**: `react-native-background-timer` or `react-native-background-actions` for checking stale todos
- **Date/Time Handling**: `date-fns` or `dayjs`

## Data Model

### Todo Object
```typescript
interface Todo {
  id: string;                    // UUID
  title: string;                 // Required
  description: string;           // Required
  priority: 'low' | 'medium' | 'high';
  time: string;                  // ISO 8601 format datetime
  repeatType: 'none' | 'daily' | 'weekly' | 'monthly' | 'yearly' | '1hr' | '4hr';
  isActive: boolean;             // False when stale (after 3 missed days)
  missedCount: number;           // Increments each day notification is not acted upon
  lastNotificationDate: string;  // ISO 8601 format date (YYYY-MM-DD)
  createdAt: string;             // ISO 8601 format datetime
  nextScheduledTime: string;     // ISO 8601 format datetime - next notification time
}
```

## Core Functionalities

### 1. Add Todo
- User fills form with: title, description, priority, time, repeat type
- Generate unique ID
- Set `isActive = true`, `missedCount = 0`
- Calculate `nextScheduledTime` based on time and repeatType
- Schedule notification
- Save to local storage

### 2. Edit Todo
- User can modify: title, description, priority, time, repeat type
- If time is changed: recalculate `nextScheduledTime` for all future occurrences
- Cancel existing scheduled notifications
- Schedule new notifications based on updated data
- Update in local storage

### 3. Delete Todo
- Remove todo from storage
- Cancel all scheduled notifications for this todo
- Remove from UI

### 4. View Todos
**Two Sections:**
- **Active Todos**: `isActive === true`, sorted by `nextScheduledTime` (earliest first)
- **Stale Todos**: `isActive === false`, sorted by `nextScheduledTime`

**Display for each todo:**
- Title
- Priority indicator (color badge: red=high, yellow=medium, green=low)
- Next scheduled time
- If overdue: "Overdue by X days" (calculate from `nextScheduledTime` to current date)
- Repeat type indicator (icon or text)

### 5. Repeating Todos

**Repeat Types and Scheduling Logic:**

- **none**: Single occurrence at specified time, then done
- **daily**: Every day at specified time
- **weekly**: Same day of week, same time, every week
- **monthly**: Same date of month, same time, every month
- **yearly**: Same date and month, same time, every year
- **1hr**: Every 1 hour from the initial scheduled time, repeats indefinitely 24/7
- **4hr**: Every 4 hours from the initial scheduled time, repeats indefinitely 24/7

**Calculation of nextScheduledTime:**
```
For 'none': nextScheduledTime = specified time
For 'daily': nextScheduledTime = today at specified time, if past then tomorrow
For 'weekly': nextScheduledTime = next occurrence of specified day+time
For 'monthly': nextScheduledTime = same day next month at specified time
For 'yearly': nextScheduledTime = same date next year at specified time
For '1hr': nextScheduledTime = last scheduled time + 1 hour
For '4hr': nextScheduledTime = last scheduled time + 4 hours
```

### 6. Notifications

**Notification Content:**
- Title: Todo title
- Body: Todo description (truncated if too long)
- Time: Current time when notification fires
- Priority: Use priority to set notification importance/channel

**Notification Actions:**
- **Finish Button**: Single action button in notification

**Finish Button Behavior:**
```
If repeatType === 'none':
  - Delete the todo completely
  - Cancel any pending notifications
  - Remove from storage

If repeatType !== 'none':
  - Dismiss notification only
  - Calculate next occurrence time
  - Update nextScheduledTime
  - Schedule next notification
  - Reset missedCount to 0
  - Update lastNotificationDate to today
  - Keep todo in storage
```

### 7. Stale Todo Detection

**Daily Background Check Logic:**
```
For each todo:
  If notification was scheduled for today (nextScheduledTime < now):
    If lastNotificationDate !== today:
      Increment missedCount
      Update lastNotificationDate to today
    
    If missedCount >= 3:
      Set isActive = false
      Cancel all scheduled notifications
      Move to Stale section
```

**Multiple Notifications Edge Case:**
- If a notification from yesterday is still in notification panel today
- And today's notification also fires
- Both notifications should be visible
- Each "Finish" action handles its specific notification
- missedCount still increments once per day (not per notification)

**Reactivating Stale Todos:**
- User clicks "Reactivate" button on stale todo
- Set `isActive = true`
- Set `missedCount = 0`
- Calculate new `nextScheduledTime` (next occurrence from now)
- Schedule notifications again
- Move back to Active section

## UI Screens

### 1. Main Screen (Todo List)
**Layout:**
```
Header: "My Todos" + Add Button (+)

Section: Active Todos
[Todo Card]
[Todo Card]
[Todo Card]

Section: Stale Todos (collapsed by default if any)
[Stale Todo Card]
[Stale Todo Card]
```

**Todo Card:**
```
[Priority Badge] Title
Description (truncated)
🔔 Next: [Time] | Repeats: [daily/weekly/etc]
[Overdue by X days] (if applicable, red text)
[Edit] [Delete] buttons
```

**Stale Todo Card:**
Same as above + [Reactivate] button

### 2. Add/Edit Todo Screen
**Form Fields:**
- Title (text input)
- Description (text area)
- Priority (picker: Low/Medium/High)
- Time (date-time picker)
- Repeat (picker: None/Daily/Weekly/Monthly/Yearly/1hr/4hr)

**Buttons:**
- Save
- Cancel

### 3. No Additional Screens Needed
Keep it simple - just these two screens.

## Technical Implementation Notes

### Storage
**Recommend SQLite with react-native-sqlite-storage:**
```sql
CREATE TABLE todos (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  priority TEXT,
  time TEXT,
  repeatType TEXT,
  isActive INTEGER,
  missedCount INTEGER,
  lastNotificationDate TEXT,
  createdAt TEXT,
  nextScheduledTime TEXT
);
```

### Notification Scheduling
```javascript
// Pseudocode
function scheduleTodoNotification(todo) {
  PushNotification.localNotificationSchedule({
    id: todo.id,
    title: todo.title,
    message: todo.description,
    date: new Date(todo.nextScheduledTime),
    actions: ['Finish'],
    repeatType: todo.repeatType === '1hr' ? 'hour' : undefined,
    // Handle different repeat types
  });
}
```

### Background Task
```javascript
// Daily check at midnight or on app resume
async function checkStaleTodos() {
  const todos = await getAllActiveTodos();
  const today = new Date().toISOString().split('T')[0];
  
  todos.forEach(todo => {
    const scheduledDate = todo.nextScheduledTime.split('T')[0];
    
    if (scheduledDate < today) {
      if (todo.lastNotificationDate !== today) {
        todo.missedCount += 1;
        todo.lastNotificationDate = today;
        
        if (todo.missedCount >= 3) {
          todo.isActive = false;
          cancelNotifications(todo.id);
        }
        
        updateTodo(todo);
      }
    }
  });
}
```

### Handling Finish Action
```javascript
// When notification action is pressed
async function handleFinishAction(todoId) {
  const todo = await getTodoById(todoId);
  
  if (todo.repeatType === 'none') {
    // Delete completely
    await deleteTodo(todoId);
    cancelNotifications(todoId);
  } else {
    // Update for next occurrence
    const nextTime = calculateNextOccurrence(
      todo.nextScheduledTime, 
      todo.repeatType
    );
    
    todo.nextScheduledTime = nextTime;
    todo.missedCount = 0;
    todo.lastNotificationDate = getTodayDate();
    
    await updateTodo(todo);
    scheduleTodoNotification(todo);
  }
  
  // Dismiss current notification
  PushNotification.cancelLocalNotification(todoId);
}
```

### Calculate Next Occurrence
```javascript
function calculateNextOccurrence(currentTime, repeatType) {
  const current = new Date(currentTime);
  
  switch(repeatType) {
    case 'daily':
      return addDays(current, 1);
    case 'weekly':
      return addWeeks(current, 1);
    case 'monthly':
      return addMonths(current, 1);
    case 'yearly':
      return addYears(current, 1);
    case '1hr':
      return addHours(current, 1);
    case '4hr':
      return addHours(current, 4);
    default:
      return current;
  }
}
```

## Edge Cases & Considerations

1. **Missed Notification Accumulation**
   - If user doesn't open app for 5 days, and a daily todo was scheduled
   - On app open, check and increment missedCount for each missed day
   - Only 3 consecutive misses trigger stale status

2. **Time Zone Changes**
   - Store all times in ISO 8601 format with timezone
   - Use device's current timezone for display

3. **App Not Running**
   - React Native notifications work even when app is closed
   - Background task may not run reliably on Android 8+
   - Alternative: Check stale status on app foreground

4. **Notification Permissions**
   - Request notification permissions on first app launch
   - Handle permission denied gracefully

5. **Hourly Repeats (1hr, 4hr)**
   - These repeat indefinitely 24/7
   - User must manually delete if they want to stop
   - Consider battery impact (document this for user)

6. **Editing Active Todo**
   - If user edits a todo that's already overdue
   - Recalculate nextScheduledTime from current time forward
   - Don't retroactively schedule missed times

7. **Month/Year Edge Cases**
   - Monthly todo on 31st: If next month has only 30 days, schedule for 30th
   - Leap year handling for yearly todos on Feb 29

## Project Structure
```
/src
  /components
    TodoCard.tsx
    TodoForm.tsx
    PriorityBadge.tsx
  /screens
    MainScreen.tsx
    AddEditTodoScreen.tsx
  /services
    storageService.ts      // SQLite operations
    notificationService.ts // Notification scheduling
    todoService.ts         // Business logic
  /utils
    dateUtils.ts
    constants.ts
  /types
    todo.types.ts
  App.tsx
```

## Development Phases

### Phase 1: Basic Setup
- Initialize React Native project
- Setup navigation (React Navigation)
- Setup SQLite storage
- Create data models

### Phase 2: Core CRUD
- Implement Add Todo
- Implement View Todos (list)
- Implement Edit Todo
- Implement Delete Todo

### Phase 3: Notifications
- Setup notification library
- Implement notification scheduling
- Handle notification actions (Finish button)
- Test notification behavior

### Phase 4: Repeating Logic
- Implement repeat calculations
- Test all repeat types
- Handle edge cases (month/year boundaries)

### Phase 5: Stale Detection
- Implement background check
- Implement stale logic
- Implement reactivate functionality
- Test missed notification scenarios

### Phase 6: Polish
- Add priority indicators
- Add overdue display
- Improve UI/UX
- Handle edge cases
- Test thoroughly

## Testing Checklist

- [ ] Add single todo, verify notification fires
- [ ] Add repeating todo (all types), verify correct intervals
- [ ] Edit todo time, verify future notifications update
- [ ] Delete todo, verify notifications canceled
- [ ] Click Finish on single todo, verify deletion
- [ ] Click Finish on repeating todo, verify next occurrence scheduled
- [ ] Miss 3 consecutive notifications, verify stale status
- [ ] Reactivate stale todo, verify notifications resume
- [ ] Test 1hr and 4hr repeats over 24 hours
- [ ] Test monthly todo on 31st transitioning to 30-day month
- [ ] Test with app closed (notifications should still fire)
- [ ] Test overdue display accuracy

## Future Enhancements (Out of Scope for v1)
- Todo categories/tags
- Completion history
- Statistics
- Dark mode
- Export/Import todos
- Custom repeat intervals
- Snooze functionality
- Todo templates