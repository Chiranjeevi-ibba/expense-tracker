import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { CategoryState, CategoryAction, Category } from '../types';
import { saveCategory, deleteCategory } from '../utils/storage';

const initialState: CategoryState = { categories: [] };

function categoryReducer(state: CategoryState, action: CategoryAction): CategoryState {
  switch (action.type) {
    case 'SET_CATEGORIES':
      return { categories: action.payload };
    case 'ADD_CATEGORY': {
      saveCategory(action.payload);
      return { categories: [...state.categories, action.payload] };
    }
    case 'UPDATE_CATEGORY': {
      saveCategory(action.payload);
      return {
        categories: state.categories.map((c) =>
          c.id === action.payload.id ? action.payload : c
        ),
      };
    }
    case 'DELETE_CATEGORY': {
      deleteCategory(action.payload);
      return { categories: state.categories.filter((c) => c.id !== action.payload) };
    }
    default:
      return state;
  }
}

interface CategoryContextValue {
  state: CategoryState;
  dispatch: React.Dispatch<CategoryAction>;
}

const CategoryContext = createContext<CategoryContextValue | undefined>(undefined);

export function CategoryProvider({ children, initialCategories }: { children: ReactNode; initialCategories: Category[] }): JSX.Element {
  const [state, dispatch] = useReducer(categoryReducer, { categories: initialCategories });

  return (
    <CategoryContext.Provider value={{ state, dispatch }}>
      {children}
    </CategoryContext.Provider>
  );
}

export function useCategories(): CategoryContextValue {
  const context = useContext(CategoryContext);
  if (!context) throw new Error('useCategories must be used within CategoryProvider');
  return context;
}
