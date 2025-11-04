import React from 'react';
import { TouchableOpacity, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useMutation } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { useTheme } from '../theme/ThemeProvider';
import styled from 'styled-components/native';
import { Id } from '../../convex/_generated/dataModel';

interface TodoItemProps {
  todo: {
    _id: Id<'todos'>;
    title: string;
    completed: boolean;
    sortIndex: number;
  };
  onPress: () => void;
  onLongPress: () => void;
  isDragging?: boolean;
}

const TodoItem: React.FC<TodoItemProps> = ({ todo, onPress, onLongPress, isDragging }) => {
  const { theme } = useTheme();
  const toggleComplete = useMutation(api.todos.toggleComplete);
  const deleteTodo = useMutation(api.todos.remove);

  // Toggle todo completion status
  const handleToggleComplete = async () => {
    try {
      await toggleComplete({
        id: todo._id,
        completed: !todo.completed,
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to update todo');
      console.error(error);
    }
  };

  // Show confirmation dialog before deleting
  const handleDelete = () => {
    Alert.alert(
      'Delete Todo',
      'Are you sure you want to delete this todo?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteTodo({ id: todo._id });
            } catch (error) {
              Alert.alert('Error', 'Failed to delete todo');
              console.error(error);
            }
          },
        },
      ]
    );
  };

  return (
    <Container
      onPress={onPress}
      onLongPress={onLongPress}
      activeOpacity={0.7}
      isDragging={isDragging}
    >
      <ContentRow>
        {/* Checkbox with gradient when completed, empty circle when not */}
        <CheckboxContainer onPress={handleToggleComplete} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          {todo.completed ? (
            // Beautiful gradient checkbox (light blue to purple) when completed
            <CheckboxGradient
              colors={['#55DDFF', '#C058F3']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Checkmark>✓</Checkmark>
            </CheckboxGradient>
          ) : (
            // Empty checkbox with border when not completed
            <Checkbox
              borderColor={theme.colors.checkbox}
              checked={false}
            />
          )}
        </CheckboxContainer>

        <TextContainer>
          <Title
            color={todo.completed ? theme.colors.completedText : theme.colors.text}
            completed={todo.completed}
          >
            {todo.title}
          </Title>
        </TextContainer>

        <DeleteButton
          onPress={handleDelete}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <DeleteIcon color={theme.colors.delete}>×</DeleteIcon>
        </DeleteButton>
      </ContentRow>
    </Container>
  );
};

const Container = styled.TouchableOpacity<{
  isDragging?: boolean;
}>`
  padding: ${(props) => props.theme.spacing.md}px;
  opacity: ${(props) => (props.isDragging ? 0.8 : 1)};
  transform: scale(${(props) => (props.isDragging ? 0.98 : 1)});
`;

const ContentRow = styled.View`
  flex-direction: row;
  align-items: center;
  gap: ${(props) => props.theme.spacing.md}px;
`;

const CheckboxContainer = styled.TouchableOpacity`
  padding-top: 2px;
`;

const Checkbox = styled.View<{
  borderColor: string;
  checked: boolean;
}>`
  width: 24px;
  height: 24px;
  border-radius: ${(props) => props.theme.borderRadius.full}px;
  border: 2px solid ${(props) => props.borderColor};
  background-color: transparent;
`;

const CheckboxGradient = styled(LinearGradient)`
  width: 24px;
  height: 24px;
  border-radius: ${(props) => props.theme.borderRadius.full}px;
  justify-content: center;
  align-items: center;
  border: none;
`;

// White checkmark with subtle glow effect
const Checkmark = styled.Text`
  color: #ffffff;
  font-size: 14px;
  font-weight: bold;
  line-height: 18px;
  text-shadow: 0 0 4px rgba(255, 255, 255, 0.5); // Subtle glow
`;

const TextContainer = styled.View`
  flex: 1;
`;

const Title = styled.Text<{ color: string; completed: boolean }>`
  font-size: ${(props) => props.theme.typography.fontSize.md}px;
  font-weight: ${(props) => props.theme.typography.fontWeight.regular};
  color: ${(props) => props.color};
  text-decoration-line: ${(props) => (props.completed ? 'line-through' : 'none')};
`;

const DeleteButton = styled.TouchableOpacity`
  padding: ${(props) => props.theme.spacing.xs}px;
`;

const DeleteIcon = styled.Text<{ color: string }>`
  color: ${(props) => props.color};
  font-size: 24px;
  font-weight: 300;
  line-height: 24px;
`;

export default TodoItem;
