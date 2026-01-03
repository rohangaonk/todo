// Main screen - Todo list
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTodoStore } from '../src/store/todoStore';
import { TodoCard } from '../src/components/TodoCard';

export default function MainScreen() {
  const router = useRouter();
  const { getActiveTodos, getStaleTodos, loadTodos, isLoading } = useTodoStore();
  const [staleSectionExpanded, setStaleSectionExpanded] = useState(false);

  const activeTodos = getActiveTodos();
  const staleTodos = getStaleTodos();

  const handleAddTodo = () => {
    router.push('/add');
  };

  const handleRefresh = async () => {
    await loadTodos();
  };

  const renderHeader = () => (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>Active Todos</Text>
      <Text style={styles.sectionCount}>{activeTodos.length}</Text>
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyIcon}>📝</Text>
      <Text style={styles.emptyTitle}>No todos yet</Text>
      <Text style={styles.emptySubtitle}>
        Tap the + button to create your first todo
      </Text>
    </View>
  );

  const renderStaleSection = () => {
    if (staleTodos.length === 0) return null;

    return (
      <View style={styles.staleSection}>
        <TouchableOpacity
          style={styles.staleSectionHeader}
          onPress={() => setStaleSectionExpanded(!staleSectionExpanded)}
        >
          <View style={styles.staleSectionTitleRow}>
            <Text style={styles.staleSectionTitle}>Stale Todos</Text>
            <View style={styles.staleBadge}>
              <Text style={styles.staleBadgeText}>{staleTodos.length}</Text>
            </View>
          </View>
          <Text style={styles.expandIcon}>
            {staleSectionExpanded ? '▼' : '▶'}
          </Text>
        </TouchableOpacity>

        {staleSectionExpanded && (
          <View style={styles.staleList}>
            {staleTodos.map((todo) => (
              <TodoCard key={todo.id} todo={todo} />
            ))}
          </View>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={activeTodos}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <TodoCard todo={item} />}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={activeTodos.length > 0 ? renderHeader : null}
        ListEmptyComponent={renderEmpty}
        ListFooterComponent={renderStaleSection}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={handleRefresh}
            tintColor="#4f46e5"
            colors={['#4f46e5']}
          />
        }
        showsVerticalScrollIndicator={false}
      />

      <TouchableOpacity style={styles.fab} onPress={handleAddTodo}>
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f0f1a',
  },
  listContent: {
    padding: 16,
    paddingBottom: 100,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#ffffff',
  },
  sectionCount: {
    marginLeft: 10,
    backgroundColor: '#4f46e5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 15,
    color: '#8080a0',
    textAlign: 'center',
  },
  staleSection: {
    marginTop: 24,
    borderTopWidth: 1,
    borderTopColor: '#2e2e4e',
    paddingTop: 16,
  },
  staleSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  staleSectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  staleSectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#f59e0b',
  },
  staleBadge: {
    marginLeft: 10,
    backgroundColor: 'rgba(245, 158, 11, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  staleBadgeText: {
    color: '#f59e0b',
    fontSize: 13,
    fontWeight: '600',
  },
  expandIcon: {
    fontSize: 14,
    color: '#8080a0',
  },
  staleList: {
    marginTop: 12,
  },
  fab: {
    position: 'absolute',
    bottom: 30,
    right: 24,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#4f46e5',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#4f46e5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  fabIcon: {
    fontSize: 32,
    color: '#ffffff',
    fontWeight: '300',
    marginTop: -2,
  },
});
