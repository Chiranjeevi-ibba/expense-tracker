import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { ExpenseState, ExpenseAction, Expense } from '../types';
import { saveExpense, deleteExpense } from '../utils/storage';

const initialState: ExpenseState = { expenses: [] };

function expenseReducer(state: ExpenseState, action: ExpenseAction): ExpenseState {
  switch (action.type) {
    case 'SET_EXPENSES':
      return { expenses: action.payload };
    case 'ADD_EXPENSE': {
      saveExpense(action.payload);
      return { expenses: [action.payload, ...state.expenses] };
    }
    case 'UPDATE_EXPENSE': {
      saveExpense(action.payload);
      return {
        expenses: state.expenses.map((e) =>
          e.id === action.payload.id ? action.payload : e
        ),
      };
    }
    case 'DELETE_EXPENSE': {
      deleteExpense(action.payload);
      return { expenses: state.expenses.filter((e) => e.id !== action.payload) };
    }
    default:
      return state;
  }
}

interface ExpenseContextValue {
  state: ExpenseState;
  dispatch: React.Dispatch<ExpenseAction>;
}

const ExpenseContext = createContext<ExpenseContextValue | undefined>(undefined);

export function ExpenseProvider({ children, initialExpenses }: { children: ReactNode; initialExpenses: Expense[] }): JSX.Element {
  const [state, dispatch] = useReducer(expenseReducer, { expenses: initialExpenses });

  return (
    <ExpenseContext.Provider value={{ state, dispatch }}>
      {children}
    </ExpenseContext.Provider>
  );
}

export function useExpenses(): ExpenseContextValue {
  const context = useContext(ExpenseContext);
  if (!context) throw new Error('useExpenses must be used within ExpenseProvider');
  return context;
}
