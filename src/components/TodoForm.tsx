// Todo form component
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
  Alert,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Priority, RepeatType, TodoFormData } from '../types/todo.types';
import { PRIORITY_COLORS, PRIORITY_LABELS, REPEAT_LABELS } from '../utils/constants';

interface TodoFormProps {
  initialData?: {
    title: string;
    description: string;
    priority: Priority;
    time: Date;
    repeatType: RepeatType;
  };
  onSubmit: (data: TodoFormData) => void;
  onCancel: () => void;
  submitLabel?: string;
}

const PRIORITIES: Priority[] = ['low', 'medium', 'high'];
const REPEAT_TYPES: RepeatType[] = ['none', 'daily', 'weekly', 'monthly', 'yearly', '1hr', '4hr'];

export function TodoForm({ initialData, onSubmit, onCancel, submitLabel = 'Save' }: TodoFormProps) {
  const [title, setTitle] = useState(initialData?.title || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [priority, setPriority] = useState<Priority>(initialData?.priority || 'medium');
  const [time, setTime] = useState<Date>(initialData?.time || new Date());
  const [repeatType, setRepeatType] = useState<RepeatType>(initialData?.repeatType || 'none');
  
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  const handleSubmit = () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a title');
      return;
    }
    if (!description.trim()) {
      Alert.alert('Error', 'Please enter a description');
      return;
    }

    // Show warning for hourly repeats
    if (repeatType === '1hr' || repeatType === '4hr') {
      Alert.alert(
        'Battery Warning',
        `Hourly notifications will continue 24/7 and may impact battery life. Continue?`,
        [
          { text: 'Cancel', style: 'cancel' },
          { 
            text: 'Continue', 
            onPress: () => {
              onSubmit({ title: title.trim(), description: description.trim(), priority, time, repeatType });
            }
          },
        ]
      );
      return;
    }

    onSubmit({ title: title.trim(), description: description.trim(), priority, time, repeatType });
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (selectedDate) {
      const newTime = new Date(time);
      newTime.setFullYear(selectedDate.getFullYear());
      newTime.setMonth(selectedDate.getMonth());
      newTime.setDate(selectedDate.getDate());
      setTime(newTime);
    }
  };

  const handleTimeChange = (event: any, selectedTime?: Date) => {
    setShowTimePicker(false);
    if (selectedTime) {
      const newTime = new Date(time);
      newTime.setHours(selectedTime.getHours());
      newTime.setMinutes(selectedTime.getMinutes());
      setTime(newTime);
    }
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Title */}
      <View style={styles.field}>
        <Text style={styles.label}>Title</Text>
        <TextInput
          style={styles.input}
          value={title}
          onChangeText={setTitle}
          placeholder="Enter todo title"
          placeholderTextColor="#606080"
          maxLength={100}
        />
      </View>

      {/* Description */}
      <View style={styles.field}>
        <Text style={styles.label}>Description</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={description}
          onChangeText={setDescription}
          placeholder="Enter todo description"
          placeholderTextColor="#606080"
          multiline
          numberOfLines={4}
          textAlignVertical="top"
        />
      </View>

      {/* Priority */}
      <View style={styles.field}>
        <Text style={styles.label}>Priority</Text>
        <View style={styles.optionsRow}>
          {PRIORITIES.map((p) => (
            <TouchableOpacity
              key={p}
              style={[
                styles.optionButton,
                priority === p && { backgroundColor: PRIORITY_COLORS[p] },
              ]}
              onPress={() => setPriority(p)}
            >
              <Text style={[
                styles.optionText,
                priority === p && styles.optionTextSelected,
              ]}>
                {PRIORITY_LABELS[p]}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Date & Time */}
      <View style={styles.field}>
        <Text style={styles.label}>Date & Time</Text>
        <View style={styles.dateTimeRow}>
          <TouchableOpacity 
            style={styles.dateTimeButton} 
            onPress={() => setShowDatePicker(true)}
          >
            <Text style={styles.dateTimeIcon}>📅</Text>
            <Text style={styles.dateTimeText}>{formatDate(time)}</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.dateTimeButton} 
            onPress={() => setShowTimePicker(true)}
          >
            <Text style={styles.dateTimeIcon}>🕐</Text>
            <Text style={styles.dateTimeText}>{formatTime(time)}</Text>
          </TouchableOpacity>
        </View>
      </View>

      {showDatePicker && (
        <DateTimePicker
          value={time}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={handleDateChange}
          minimumDate={new Date()}
        />
      )}

      {showTimePicker && (
        <DateTimePicker
          value={time}
          mode="time"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={handleTimeChange}
        />
      )}

      {/* Repeat Type */}
      <View style={styles.field}>
        <Text style={styles.label}>Repeat</Text>
        <View style={styles.repeatGrid}>
          {REPEAT_TYPES.map((r) => (
            <TouchableOpacity
              key={r}
              style={[
                styles.repeatButton,
                repeatType === r && styles.repeatButtonSelected,
              ]}
              onPress={() => setRepeatType(r)}
            >
              <Text style={[
                styles.repeatText,
                repeatType === r && styles.repeatTextSelected,
              ]}>
                {REPEAT_LABELS[r]}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.actions}>
        <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
          <Text style={styles.submitButtonText}>{submitLabel}</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  field: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#a0a0b0',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: '#1e1e2e',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#ffffff',
    borderWidth: 1,
    borderColor: '#2e2e4e',
  },
  textArea: {
    height: 120,
    textAlignVertical: 'top',
  },
  optionsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  optionButton: {
    flex: 1,
    backgroundColor: '#1e1e2e',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2e2e4e',
  },
  optionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#8080a0',
  },
  optionTextSelected: {
    color: '#ffffff',
  },
  dateTimeRow: {
    flexDirection: 'row',
    gap: 12,
  },
  dateTimeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1e1e2e',
    borderRadius: 12,
    padding: 14,
    gap: 10,
    borderWidth: 1,
    borderColor: '#2e2e4e',
  },
  dateTimeIcon: {
    fontSize: 18,
  },
  dateTimeText: {
    fontSize: 14,
    color: '#ffffff',
    flex: 1,
  },
  repeatGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  repeatButton: {
    backgroundColor: '#1e1e2e',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#2e2e4e',
  },
  repeatButtonSelected: {
    backgroundColor: '#4f46e5',
    borderColor: '#4f46e5',
  },
  repeatText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#8080a0',
  },
  repeatTextSelected: {
    color: '#ffffff',
  },
  actions: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 16,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: 'transparent',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#4e4e6e',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#8080a0',
  },
  submitButton: {
    flex: 1,
    backgroundColor: '#4f46e5',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
  },
});
