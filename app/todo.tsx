import { useState, useEffect } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { View, ScrollView, ActivityIndicator, Text } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { 
  Appbar, 
  Button, 
  Checkbox, 
  List, 
  Surface, 
  TextInput,
  Modal,
  Portal,
  IconButton
} from 'react-native-paper';

type Todo = {
  id: string;
  title: string;
  completed: boolean;
};

export default function TodoLayout() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(false);
  
  // State untuk edit todo
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [modalVisible, setModalVisible] = useState(false);

  // Load todos dari AsyncStorage saat pertama kali render
  useEffect(() => {
    loadTodos();
  }, []);

  const loadTodos = async () => {
    try {
      setLoading(true);
      const storedTodos = await AsyncStorage.getItem('todos');
      if (storedTodos) {
        setTodos(JSON.parse(storedTodos));
      }
    } catch (error) {
      console.error('Error loading todos:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveTodos = async (todosToSave: Todo[]) => {
    try {
      await AsyncStorage.setItem('todos', JSON.stringify(todosToSave));
    } catch (error) {
      console.error('Error saving todos:', error);
    }
  };

  const handleAddTodo = async () => {
    if (title.trim() === '') return;
    
    const newTodo: Todo = {
      id: Date.now().toString(),
      title: title.trim(),
      completed: false
    };
    
    const updatedTodos = [...todos, newTodo];
    setTodos(updatedTodos);
    setTitle('');
    
    // Save ke AsyncStorage
    await saveTodos(updatedTodos);
  };

  const handleToggleTodo = async (id: string) => {
    const updatedTodos = todos.map(todo => 
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    );
    setTodos(updatedTodos);
    
    // Save ke AsyncStorage
    await saveTodos(updatedTodos);
  };

  const handleDeleteTodo = async (id: string) => {
    const updatedTodos = todos.filter(todo => todo.id !== id);
    setTodos(updatedTodos);
    
    // Save ke AsyncStorage
    await saveTodos(updatedTodos);
  };

  // Fungsi untuk membuka modal edit
  const handleEditTodo = (todo: Todo) => {
    setEditingTodo(todo);
    setEditTitle(todo.title);
    setModalVisible(true);
  };

  // Fungsi untuk update todo
  const handleUpdateTodo = async () => {
    if (!editingTodo || editTitle.trim() === '') return;
    
    const updatedTodos = todos.map(todo =>
      todo.id === editingTodo.id ? { ...todo, title: editTitle.trim() } : todo
    );
    
    setTodos(updatedTodos);
    setModalVisible(false);
    setEditingTodo(null);
    setEditTitle('');
    
    // Save ke AsyncStorage
    await saveTodos(updatedTodos);
  };

  // Tampilkan loading indicator
  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </SafeAreaView>
    );
  }

  return (
    <>
      <SafeAreaView style={{ flex: 1 }}>
        <Appbar.Header>
          <Appbar.BackAction onPress={() => {}} />
          <Appbar.Content title="Todo Details" />
        </Appbar.Header>

        <View style={{ padding: 16, flex: 1 }}>
          {/* Input untuk menambah todo */}
          <Surface style={{ padding: 16, borderRadius: 8, elevation: 4, marginBottom: 16 }}>
            <TextInput
              label="New Todo"
              value={title}
              onChangeText={setTitle}
              mode="outlined"
              right={
                <TextInput.Icon 
                  icon="plus" 
                  onPress={handleAddTodo} 
                />
              }
              onSubmitEditing={handleAddTodo}
            />
          </Surface>

          {/* List todo */}
          <ScrollView style={{ marginTop: 16 }}>
            {todos.map((todo) => (
              <Surface 
                key={todo.id}
                style={{ 
                  marginBottom: 12, 
                  borderRadius: 8, 
                  elevation: 2, 
                  padding: 12 
                }}
              >
                <List.Item
                  title={todo.title}
                  titleStyle={{
                    textDecorationLine: todo.completed ? 'line-through' : 'none',
                    color: todo.completed ? '#999' : '#000'
                  }}
                  left={() => (
                    <Checkbox
                      status={todo.completed ? 'checked' : 'unchecked'}
                      onPress={() => handleToggleTodo(todo.id)}
                    />
                  )}
                  right={() => (
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <IconButton
                        icon="pencil"
                        size={20}
                        onPress={() => handleEditTodo(todo)}
                        iconColor="#6200ee"
                      />
                      <Button
                        mode="text"
                        onPress={() => handleDeleteTodo(todo.id)}
                        textColor="#FF3B30"
                        compact
                      >
                        Delete
                      </Button>
                    </View>
                  )}
                />
              </Surface>
            ))}
          </ScrollView>
        </View>
      </SafeAreaView>

      {/* Modal untuk edit todo */}
      <Portal>
        <Modal
          visible={modalVisible}
          onDismiss={() => {
            setModalVisible(false);
            setEditingTodo(null);
            setEditTitle('');
          }}
          contentContainerStyle={{
            backgroundColor: 'white',
            padding: 20,
            margin: 20,
            borderRadius: 8
          }}
        >
          <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 16 }}>
            Edit Todo
          </Text>
          
          <TextInput
            label="Todo Title"
            value={editTitle}
            onChangeText={setEditTitle}
            mode="outlined"
            style={{ marginBottom: 20 }}
            onSubmitEditing={handleUpdateTodo}
          />
          
          <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 8 }}>
            <Button
              mode="outlined"
              onPress={() => {
                setModalVisible(false);
                setEditingTodo(null);
                setEditTitle('');
              }}
            >
              Cancel
            </Button>
            <Button
              mode="contained"
              onPress={handleUpdateTodo}
              disabled={editTitle.trim() === ''}
            >
              Save
            </Button>
          </View>
        </Modal>
      </Portal>
    </>
  );
}