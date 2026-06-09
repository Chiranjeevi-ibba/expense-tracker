import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { AuthState, AuthAction, AuthUser } from '../types';

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
};

function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'LOGIN':
      return { user: action.payload, isAuthenticated: true };
    case 'LOGOUT':
      return { user: null, isAuthenticated: false };
    default:
      return state;
  }
}

interface AuthContextValue {
  state: AuthState;
  dispatch: React.Dispatch<AuthAction>;
  login: (user: AuthUser) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const SESSION_KEY = 'expense_tracker_session';

export function AuthProvider({ children }: { children: ReactNode }): JSX.Element {
  const [state, dispatch] = useReducer(authReducer, initialState, () => {
    const stored = sessionStorage.getItem(SESSION_KEY);
    if (stored) {
      const user = JSON.parse(stored) as AuthUser;
      return { user, isAuthenticated: true };
    }
    return initialState;
  });

  useEffect(() => {
    if (state.user) {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(state.user));
    } else {
      sessionStorage.removeItem(SESSION_KEY);
    }
  }, [state.user]);

  const login = (user: AuthUser): void => {
    dispatch({ type: 'LOGIN', payload: user });
  };

  const logout = (): void => {
    dispatch({ type: 'LOGOUT' });
  };

  return (
    <AuthContext.Provider value={{ state, dispatch, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
