// Priority badge component
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Priority } from '../types/todo.types';
import { PRIORITY_COLORS, PRIORITY_LABELS } from '../utils/constants';

interface PriorityBadgeProps {
  priority: Priority;
  size?: 'small' | 'medium';
}

export function PriorityBadge({ priority, size = 'medium' }: PriorityBadgeProps) {
  const backgroundColor = PRIORITY_COLORS[priority];
  const isSmall = size === 'small';
  
  return (
    <View style={[
      styles.badge, 
      { backgroundColor },
      isSmall && styles.badgeSmall
    ]}>
      <Text style={[styles.text, isSmall && styles.textSmall]}>
        {PRIORITY_LABELS[priority]}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  badgeSmall: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  text: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  textSmall: {
    fontSize: 10,
  },
});
