// Todo card component
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Todo } from '../types/todo.types';
import { PriorityBadge } from './PriorityBadge';
import { REPEAT_LABELS, REPEAT_ICONS } from '../utils/constants';
import { formatDisplayTime, getOverdueDays, isOverdue } from '../utils/dateUtils';
import { useTodoStore } from '../store/todoStore';

interface TodoCardProps {
  todo: Todo;
}

export function TodoCard({ todo }: TodoCardProps) {
  const router = useRouter();
  const { deleteTodo, reactivateTodo } = useTodoStore();
  
  const overdueDays = getOverdueDays(todo.nextScheduledTime);
  const isTaskOverdue = isOverdue(todo.nextScheduledTime);

  const handleEdit = () => {
    router.push(`/edit/${todo.id}`);
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Todo',
      `Are you sure you want to delete "${todo.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteTodo(todo.id);
          },
        },
      ]
    );
  };

  const handleReactivate = async () => {
    await reactivateTodo(todo.id);
  };

  return (
    <View style={[styles.card, !todo.isActive && styles.cardStale]}>
      <View style={styles.header}>
        <PriorityBadge priority={todo.priority} size="small" />
        <Text style={styles.title} numberOfLines={1}>
          {todo.title}
        </Text>
      </View>

      <Text style={styles.description} numberOfLines={2}>
        {todo.description}
      </Text>

      <View style={styles.infoRow}>
        <View style={styles.infoItem}>
          <Text style={styles.infoIcon}>🔔</Text>
          <Text style={styles.infoText}>
            {formatDisplayTime(todo.nextScheduledTime)}
          </Text>
        </View>
        
        <View style={styles.infoItem}>
          <Text style={styles.infoIcon}>{REPEAT_ICONS[todo.repeatType]}</Text>
          <Text style={styles.infoText}>
            {REPEAT_LABELS[todo.repeatType]}
          </Text>
        </View>
      </View>

      {isTaskOverdue && todo.isActive && (
        <View style={styles.overdueContainer}>
          <Text style={styles.overdueText}>
            ⚠️ Overdue by {overdueDays} day{overdueDays !== 1 ? 's' : ''}
          </Text>
        </View>
      )}

      {!todo.isActive && (
        <View style={styles.staleNotice}>
          <Text style={styles.staleText}>
            ⚠️ This todo has been marked as stale (missed {todo.missedCount} notifications)
          </Text>
        </View>
      )}

      <View style={styles.actions}>
        {todo.isActive ? (
          <>
            <TouchableOpacity style={styles.editButton} onPress={handleEdit}>
              <Text style={styles.editButtonText}>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
              <Text style={styles.deleteButtonText}>Delete</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <TouchableOpacity style={styles.reactivateButton} onPress={handleReactivate}>
              <Text style={styles.reactivateButtonText}>Reactivate</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
              <Text style={styles.deleteButtonText}>Delete</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1e1e2e',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#2e2e4e',
  },
  cardStale: {
    opacity: 0.7,
    borderColor: '#ef4444',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  title: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    color: '#ffffff',
  },
  description: {
    fontSize: 14,
    color: '#a0a0b0',
    marginBottom: 12,
    lineHeight: 20,
  },
  infoRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 12,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  infoIcon: {
    fontSize: 14,
  },
  infoText: {
    fontSize: 13,
    color: '#8080a0',
  },
  overdueContainer: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderRadius: 8,
    padding: 8,
    marginBottom: 12,
  },
  overdueText: {
    color: '#ef4444',
    fontSize: 13,
    fontWeight: '500',
  },
  staleNotice: {
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
    borderRadius: 8,
    padding: 8,
    marginBottom: 12,
  },
  staleText: {
    color: '#f59e0b',
    fontSize: 13,
    fontWeight: '500',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 4,
  },
  editButton: {
    flex: 1,
    backgroundColor: '#4f46e5',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  editButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
  deleteButton: {
    flex: 1,
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ef4444',
  },
  deleteButtonText: {
    color: '#ef4444',
    fontSize: 14,
    fontWeight: '600',
  },
  reactivateButton: {
    flex: 1,
    backgroundColor: '#22c55e',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  reactivateButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
});
