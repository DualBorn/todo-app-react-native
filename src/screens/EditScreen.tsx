import React, { useState, useEffect } from 'react';
import { TextInput, TouchableOpacity, Text, Alert, ScrollView } from 'react-native';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { useTheme } from '../theme/ThemeProvider';
import styled from 'styled-components/native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../navigation/AppNavigator';
import { Id } from '../../convex/_generated/dataModel';

type EditScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Edit'>;
type EditScreenRouteProp = RouteProp<RootStackParamList, 'Edit'>;

const EditScreen: React.FC = () => {
  const { theme } = useTheme();
  const navigation = useNavigation<EditScreenNavigationProp>();
  const route = useRoute<EditScreenRouteProp>();
  const todoId = route.params?.todoId; // undefined if creating new, defined if editing

  const [title, setTitle] = useState('');

  // Only fetch todo if we're editing (todoId exists)
  // Skip query if creating new todo
  const existingTodo = useQuery(
    todoId ? api.todos.get : 'skip',
    todoId ? { id: todoId as Id<'todos'> } : 'skip'
  );
  const createTodo = useMutation(api.todos.create);
  const updateTodo = useMutation(api.todos.update);

  // Loading only when editing and todo hasn't loaded yet
  const isLoading = todoId !== undefined && existingTodo === undefined;

  // Populate form when editing existing todo
  useEffect(() => {
    if (existingTodo) {
      setTitle(existingTodo.title);
    }
  }, [existingTodo]);

  // Save or create todo depending on whether we have a todoId
  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Title is required');
      return;
    }

    try {
      if (todoId) {
        // Update existing todo
        await updateTodo({
          id: todoId as Id<'todos'>,
          title: title.trim(),
        });
      } else {
        // Create new todo
        await createTodo({
          title: title.trim(),
        });
      }
      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', 'Failed to save todo');
      console.error(error);
    }
  };

  if (isLoading) {
    return (
      <Container backgroundColor={theme.colors.background}>
        <LoadingText color={theme.colors.textSecondary}>Loading...</LoadingText>
      </Container>
    );
  }

  return (
    <Container backgroundColor={theme.colors.background}>
      <ScrollView
        contentContainerStyle={{ padding: theme.spacing.md }}
        keyboardShouldPersistTaps="handled"
      >
        <FieldContainer>
          <Label color={theme.colors.text}>Title *</Label>
          <Input
            placeholder="Enter todo title"
            placeholderTextColor={theme.colors.placeholder}
            value={title}
            onChangeText={setTitle}
            backgroundColor={theme.colors.inputBackground}
            color={theme.colors.text}
            borderColor={theme.colors.border}
            autoFocus
          />
        </FieldContainer>

        <ButtonRow>
          <CancelButton
            onPress={() => navigation.goBack()}
            backgroundColor={theme.colors.surface}
            borderColor={theme.colors.border}
          >
            <CancelButtonText color={theme.colors.text}>Cancel</CancelButtonText>
          </CancelButton>

          <SaveButton onPress={handleSave} backgroundColor={theme.colors.primary}>
            <SaveButtonText color="#FFFFFF">
              {todoId ? 'Update' : 'Create'}
            </SaveButtonText>
          </SaveButton>
        </ButtonRow>
      </ScrollView>
    </Container>
  );
};

const Container = styled.View<{ backgroundColor: string }>`
  flex: 1;
  background-color: ${(props) => props.backgroundColor};
`;

const FieldContainer = styled.View`
  margin-bottom: ${(props) => props.theme.spacing.lg}px;
`;

const Label = styled.Text<{ color: string }>`
  font-size: ${(props) => props.theme.typography.fontSize.md}px;
  font-weight: ${(props) => props.theme.typography.fontWeight.semiBold};
  color: ${(props) => props.color};
  margin-bottom: ${(props) => props.theme.spacing.sm}px;
`;

const Input = styled.TextInput<{
  backgroundColor: string;
  color: string;
  borderColor: string;
}>`
  padding: ${(props) => props.theme.spacing.md}px;
  background-color: ${(props) => props.backgroundColor};
  border: 1px solid ${(props) => props.borderColor};
  border-radius: ${(props) => props.theme.borderRadius.md}px;
  font-size: ${(props) => props.theme.typography.fontSize.md}px;
  color: ${(props) => props.color};
`;

const ButtonRow = styled.View`
  flex-direction: row;
  gap: ${(props) => props.theme.spacing.md}px;
  margin-top: ${(props) => props.theme.spacing.lg}px;
`;

const CancelButton = styled.TouchableOpacity<{
  backgroundColor: string;
  borderColor: string;
}>`
  flex: 1;
  padding: ${(props) => props.theme.spacing.md}px;
  background-color: ${(props) => props.backgroundColor};
  border: 1px solid ${(props) => props.borderColor};
  border-radius: ${(props) => props.theme.borderRadius.md}px;
  align-items: center;
`;

const CancelButtonText = styled.Text<{ color: string }>`
  font-size: ${(props) => props.theme.typography.fontSize.md}px;
  font-weight: ${(props) => props.theme.typography.fontWeight.semiBold};
  color: ${(props) => props.color};
`;

const SaveButton = styled.TouchableOpacity<{ backgroundColor: string }>`
  flex: 1;
  padding: ${(props) => props.theme.spacing.md}px;
  background-color: ${(props) => props.backgroundColor};
  border-radius: ${(props) => props.theme.borderRadius.md}px;
  align-items: center;
`;

const SaveButtonText = styled.Text<{ color: string }>`
  font-size: ${(props) => props.theme.typography.fontSize.md}px;
  font-weight: ${(props) => props.theme.typography.fontWeight.semiBold};
  color: ${(props) => props.color};
`;

const LoadingText = styled.Text<{ color: string }>`
  font-size: ${(props) => props.theme.typography.fontSize.md}px;
  color: ${(props) => props.color};
  text-align: center;
  margin-top: ${(props) => props.theme.spacing.xl}px;
`;

export default EditScreen;
