import React, { useState, useCallback, useMemo } from 'react';
import { View, TextInput, TouchableOpacity, Text, ActivityIndicator, Alert, ImageBackground, ScrollView, Platform, StatusBar } from 'react-native';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { useTheme } from '../theme/ThemeProvider';
import styled from 'styled-components/native';
import DraggableFlatList, { RenderItemParams, ScaleDecorator } from 'react-native-draggable-flatlist';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import TodoItem from '../components/TodoItem';
import { Id } from '../../convex/_generated/dataModel';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type HomeScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Home'>;

type FilterType = 'All' | 'Active' | 'Completed';

const HomeScreen: React.FC = () => {
  const { theme, themeMode, toggleTheme } = useTheme();
  const navigation = useNavigation<HomeScreenNavigationProp>();
  const insets = useSafeAreaInsets(); // Get safe area insets for header positioning
  const [newTodoTitle, setNewTodoTitle] = useState('');
  const [filter, setFilter] = useState<FilterType>('All');

  // Fetch todos from Convex - this automatically updates when data changes
  const todos = useQuery(api.todos.list);
  const createTodo = useMutation(api.todos.create);
  const reorderTodos = useMutation(api.todos.reorder);
  const clearCompletedTodos = useMutation(api.todos.clearCompleted);

  // Convex queries return undefined while loading
  const isLoading = todos === undefined;

  // Filter todos based on selected filter type
  // Memoized to avoid recalculating on every render
  const filteredTodos = useMemo(() => {
    if (!todos) return [];
    switch (filter) {
      case 'Active':
        return todos.filter((todo: any) => !todo.completed);
      case 'Completed':
        return todos.filter((todo: any) => todo.completed);
      default:
        return todos;
    }
  }, [todos, filter]);

  // Count how many active (incomplete) todos we have
  // Used for the "X items left" display
  const activeTodosCount = useMemo(() => {
    if (!todos) return 0;
    return todos.filter((todo: any) => !todo.completed).length;
  }, [todos]);

  const handleAddTodo = async () => {
    // Skip if input is empty
    if (!newTodoTitle.trim()) {
      return;
    }

    try {
      await createTodo({
        title: newTodoTitle.trim(),
      });
      // Clear input after successful creation
      setNewTodoTitle('');
    } catch (error) {
      Alert.alert('Error', 'Failed to create todo');
      console.error(error);
    }
  };

  const handleClearCompleted = async () => {
    try {
      await clearCompletedTodos();
    } catch (error) {
      Alert.alert('Error', 'Failed to clear completed todos');
      console.error(error);
    }
  };

  // Called when user finishes dragging a todo item
  // Updates the sortIndex for all todos based on new order
  const handleDragEnd = useCallback(
    async ({ data }: { data: typeof todos }) => {
      if (!data) return;
      // Extract IDs in the new order
      const todoIds = data.map((todo: any) => todo._id);
      try {
        await reorderTodos({ todoIds });
      } catch (error) {
        Alert.alert('Error', 'Failed to reorder todos');
        console.error(error);
      }
    },
    [reorderTodos]
  );

  // Render function for each todo item in the draggable list
  const renderItem = ({ item, drag, isActive }: RenderItemParams<any>) => {
    return (
      <ScaleDecorator>
        <TodoItem
          todo={item}
          onPress={() => navigation.navigate('Edit', { todoId: item._id })}
          onLongPress={drag} // Starts drag operation
          isDragging={isActive} // Visual feedback during drag
        />
      </ScaleDecorator>
    );
  };

  // Select header background image based on current theme
  const headerImage = themeMode === 'dark' 
    ? require('../../assets/darkmode.jpg')
    : require('../../assets/lightmode.jpg');

  return (
    <Container backgroundColor={theme.colors.background}>
      <HeaderBackground source={headerImage} resizeMode="cover" topInset={insets.top}>
        <HeaderContent topInset={insets.top}>
          <HeaderTitle color="#FFFFFF">TODO</HeaderTitle>
          <ThemeToggleButton onPress={toggleTheme} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <ThemeToggleText>{themeMode === 'dark' ? '☀️' : '🌙'}</ThemeToggleText>
          </ThemeToggleButton>
        </HeaderContent>
      </HeaderBackground>

      <ContentContainer>
        {/* Create Todo Input */}
        <InputCard backgroundColor={theme.colors.cardBackground} shadowColor={theme.colors.shadow}>
          <InputRow>
            <CheckboxPlaceholder borderColor={theme.colors.checkbox} />
            <TodoInput
              placeholder="Create a new todo..."
              placeholderTextColor={theme.colors.placeholder}
              value={newTodoTitle}
              onChangeText={setNewTodoTitle}
              onSubmitEditing={handleAddTodo}
              backgroundColor={theme.colors.inputBackground}
              color={theme.colors.text}
            />
          </InputRow>
        </InputCard>

        {/* Todo List Container */}
        <ListCard backgroundColor={theme.colors.cardBackground} shadowColor={theme.colors.shadow}>
          {isLoading ? (
            <LoadingContainer>
              <ActivityIndicator size="large" color={theme.colors.primary} />
            </LoadingContainer>
          ) : filteredTodos.length === 0 ? (
            <EmptyContainer>
              <EmptyText color={theme.colors.textSecondary}>
                {filter === 'All' ? 'No todos yet. Add one above!' : `No ${filter.toLowerCase()} todos`}
              </EmptyText>
            </EmptyContainer>
          ) : (
            <>
              <DraggableFlatList
                data={filteredTodos as any}
                onDragEnd={handleDragEnd}
                keyExtractor={(item: any) => item._id}
                renderItem={renderItem}
                scrollEnabled={false}
                ItemSeparatorComponent={() => <Separator borderColor={theme.colors.border} />}
              />
              
              {/* Footer inside List Container */}
              <Separator borderColor={theme.colors.border} />
              <Footer>
                <ItemsLeft color={theme.colors.textSecondary}>
                  {activeTodosCount} {activeTodosCount === 1 ? 'item' : 'items'} left
                </ItemsLeft>
                <ClearButton onPress={handleClearCompleted} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                  <ClearButtonText color={theme.colors.textSecondary}>Clear Completed</ClearButtonText>
                </ClearButton>
              </Footer>
            </>
          )}
        </ListCard>

        {/* Filter Bar */}
        <FilterCard backgroundColor={theme.colors.cardBackground} shadowColor={theme.colors.shadow}>
          <FilterRow>
            <FilterButton
              onPress={() => setFilter('All')}
              active={filter === 'All'}
              activeColor={theme.colors.filterActive}
              inactiveColor={theme.colors.filterInactive}
            >
              <FilterText active={filter === 'All'} activeColor={theme.colors.filterActive} inactiveColor={theme.colors.filterInactive}>
                All
              </FilterText>
            </FilterButton>
            <FilterButton
              onPress={() => setFilter('Active')}
              active={filter === 'Active'}
              activeColor={theme.colors.filterActive}
              inactiveColor={theme.colors.filterInactive}
            >
              <FilterText active={filter === 'Active'} activeColor={theme.colors.filterActive} inactiveColor={theme.colors.filterInactive}>
                Active
              </FilterText>
            </FilterButton>
            <FilterButton
              onPress={() => setFilter('Completed')}
              active={filter === 'Completed'}
              activeColor={theme.colors.filterActive}
              inactiveColor={theme.colors.filterInactive}
            >
              <FilterText active={filter === 'Completed'} activeColor={theme.colors.filterActive} inactiveColor={theme.colors.filterInactive}>
                Completed
              </FilterText>
            </FilterButton>
          </FilterRow>
        </FilterCard>

        {/* Bottom Hint */}
        <HintText color={theme.colors.textSecondary}>Drag and drop to reorder list</HintText>
      </ContentContainer>
    </Container>
  );
};

const Container = styled.View<{ backgroundColor: string }>`
  flex: 1;
  background-color: ${(props) => props.backgroundColor};
`;

const HeaderBackground = styled.ImageBackground<{ topInset: number }>`
  width: 100%;
  height: ${(props) => 200 + props.topInset}px;
  justify-content: flex-start;
  padding-top: 0;
`;

const HeaderContent = styled.View<{ topInset: number }>`
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  padding-top: ${(props) => props.topInset + props.theme.spacing.xl}px;
  padding-bottom: ${(props) => props.theme.spacing.md}px;
  padding-left: ${(props) => props.theme.spacing.lg}px;
  padding-right: ${(props) => props.theme.spacing.lg}px;
`;

const HeaderTitle = styled.Text<{ color: string }>`
  font-size: ${(props) => props.theme.typography.fontSize.xxxl}px;
  font-weight: ${(props) => props.theme.typography.fontWeight.bold};
  color: ${(props) => props.color};
  letter-spacing: 12px;
  text-transform: uppercase;
`;

const ThemeToggleButton = styled.TouchableOpacity`
  width: 32px;
  height: 32px;
  justify-content: center;
  align-items: center;
`;

const ThemeToggleText = styled.Text`
  font-size: 24px;
`;

const ContentContainer = styled.View`
  flex: 1;
  padding: ${(props) => props.theme.spacing.md}px;
  margin-top: -80px;
`;

const InputCard = styled.View<{ backgroundColor: string; shadowColor: string }>`
  background-color: ${(props) => props.backgroundColor};
  border-radius: ${(props) => props.theme.borderRadius.md}px;
  padding: ${(props) => props.theme.spacing.md}px;
  margin-bottom: ${(props) => props.theme.spacing.md}px;
  shadow-color: ${(props) => props.shadowColor};
  shadow-offset: 0px 2px;
  shadow-opacity: 0.1;
  shadow-radius: 4px;
  elevation: 4;
`;

const InputRow = styled.View`
  flex-direction: row;
  align-items: center;
  gap: ${(props) => props.theme.spacing.md}px;
`;

const CheckboxPlaceholder = styled.View<{ borderColor: string }>`
  width: 24px;
  height: 24px;
  border-radius: ${(props) => props.theme.borderRadius.full}px;
  border: 2px solid ${(props) => props.borderColor};
`;

const TodoInput = styled.TextInput<{
  backgroundColor: string;
  color: string;
}>`
  flex: 1;
  font-size: ${(props) => props.theme.typography.fontSize.md}px;
  color: ${(props) => props.color};
  background-color: ${(props) => props.backgroundColor};
`;

const ListCard = styled.View<{ backgroundColor: string; shadowColor: string }>`
  background-color: ${(props) => props.backgroundColor};
  border-radius: ${(props) => props.theme.borderRadius.md}px;
  margin-bottom: ${(props) => props.theme.spacing.md}px;
  shadow-color: ${(props) => props.shadowColor};
  shadow-offset: 0px 2px;
  shadow-opacity: 0.1;
  shadow-radius: 4px;
  elevation: 4;
  min-height: 200px;
`;

const LoadingContainer = styled.View`
  padding: ${(props) => props.theme.spacing.xl}px;
  align-items: center;
  justify-content: center;
`;

const EmptyContainer = styled.View`
  padding: ${(props) => props.theme.spacing.xl}px;
  align-items: center;
  justify-content: center;
`;

const EmptyText = styled.Text<{ color: string }>`
  font-size: ${(props) => props.theme.typography.fontSize.md}px;
  color: ${(props) => props.color};
`;

const Separator = styled.View<{ borderColor: string }>`
  height: 1px;
  background-color: ${(props) => props.borderColor};
  margin: 0 ${(props) => props.theme.spacing.md}px;
`;

const Footer = styled.View`
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  padding: ${(props) => props.theme.spacing.md}px;
`;

const ItemsLeft = styled.Text<{ color: string }>`
  font-size: ${(props) => props.theme.typography.fontSize.sm}px;
  color: ${(props) => props.color};
`;

const ClearButton = styled.TouchableOpacity``;

const ClearButtonText = styled.Text<{ color: string }>`
  font-size: ${(props) => props.theme.typography.fontSize.sm}px;
  color: ${(props) => props.color};
`;

const FilterCard = styled.View<{ backgroundColor: string; shadowColor: string }>`
  background-color: ${(props) => props.backgroundColor};
  border-top-left-radius: ${(props) => props.theme.borderRadius.md}px;
  border-top-right-radius: ${(props) => props.theme.borderRadius.md}px;
  border-bottom-left-radius: ${(props) => props.theme.borderRadius.md}px;
  border-bottom-right-radius: ${(props) => props.theme.borderRadius.md}px;
  padding: ${(props) => props.theme.spacing.md}px;
  margin-bottom: ${(props) => props.theme.spacing.md}px;
  shadow-color: ${(props) => props.shadowColor};
  shadow-offset: 0px 2px;
  shadow-opacity: 0.1;
  shadow-radius: 4px;
  elevation: 4;
`;

const FilterRow = styled.View`
  flex-direction: row;
  justify-content: center;
  gap: ${(props) => props.theme.spacing.lg}px;
`;

const FilterButton = styled.TouchableOpacity<{
  active: boolean;
  activeColor: string;
  inactiveColor: string;
}>`
  padding: ${(props) => props.theme.spacing.sm}px;
  background-color: transparent;
`;

const FilterText = styled.Text<{
  active: boolean;
  activeColor: string;
  inactiveColor: string;
}>`
  font-size: ${(props) => props.theme.typography.fontSize.md}px;
  font-weight: ${(props) => props.theme.typography.fontWeight.regular};
  color: ${(props) => (props.active ? props.activeColor : props.inactiveColor)};
`;

const HintText = styled.Text<{ color: string }>`
  font-size: ${(props) => props.theme.typography.fontSize.sm}px;
  color: ${(props) => props.color};
  text-align: center;
  margin-top: ${(props) => props.theme.spacing.md}px;
`;

export default HomeScreen;
