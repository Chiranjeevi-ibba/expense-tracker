// ============================================================
// All application TypeScript interfaces — zero `any` types
// ============================================================

export type UserRole = 'admin' | 'user';

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  createdAt: string;
}

export type AuthUser = Omit<User, 'password'>;

export interface Category {
  id: string;
  name: string;
  icon: string;
  colour: string;
  monthlyBudget: number;
  active: boolean;
  createdAt: string;
}

export interface Expense {
  id: string;
  userId: string;
  title: string;
  amount: number;
  categoryId: string;
  date: string; // ISO date string YYYY-MM-DD
  note: string;
  createdAt: string;
}

// ---- Form payloads (no id / timestamps) ----

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface CategoryPayload {
  name: string;
  icon: string;
  colour: string;
  monthlyBudget: number;
  active: boolean;
}

export interface ExpensePayload {
  title: string;
  amount: number;
  categoryId: string;
  date: string;
  note: string;
}

// ---- Filter types ----

export interface ExpenseFilters {
  categoryId: string;
  month: string;   // "YYYY-MM" or ""
  minAmount: string;
  maxAmount: string;
}

// ---- Summary / Budget ----

export interface BudgetSummary {
  category: Category;
  budgeted: number;
  spent: number;
  remaining: number;
  percentage: number;
  isWarning: boolean;   // >= 80%
  isOverBudget: boolean; // > 100%
}

// ---- API / Storage ----

export interface AppData {
  users: User[];
  categories: Category[];
  expenses: Expense[];
}

export interface ApiError {
  message: string;
  status?: number;
}

// ---- Auth Context ----

export type AuthAction =
  | { type: 'LOGIN'; payload: AuthUser }
  | { type: 'LOGOUT' };

export interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
}

// ---- Expense Context ----

export type ExpenseAction =
  | { type: 'SET_EXPENSES'; payload: Expense[] }
  | { type: 'ADD_EXPENSE'; payload: Expense }
  | { type: 'UPDATE_EXPENSE'; payload: Expense }
  | { type: 'DELETE_EXPENSE'; payload: string };

export interface ExpenseState {
  expenses: Expense[];
}

// ---- Category Context ----

export type CategoryAction =
  | { type: 'SET_CATEGORIES'; payload: Category[] }
  | { type: 'ADD_CATEGORY'; payload: Category }
  | { type: 'UPDATE_CATEGORY'; payload: Category }
  | { type: 'DELETE_CATEGORY'; payload: string };

export interface CategoryState {
  categories: Category[];
}
