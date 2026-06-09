import { AppData, User, Category, Expense } from '../types';

const STORAGE_KEY = 'expense_tracker_data';

// Seed from public/data.json on first load
export async function initStorage(): Promise<void> {
  const existing = localStorage.getItem(STORAGE_KEY);
  if (!existing) {
    try {
      const response = await fetch('/data.json');
      if (!response.ok) throw new Error('Failed to load seed data');
      const seed: AppData = await response.json();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
    } catch (err) {
      // Fallback: empty dataset
      const empty: AppData = { users: [], categories: [], expenses: [] };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(empty));
    }
  }
}

function readData(): AppData {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return { users: [], categories: [], expenses: [] };
  return JSON.parse(raw) as AppData;
}

function writeData(data: AppData): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

// ---- Users ----
export function getUsers(): User[] {
  return readData().users;
}

export function getUserById(id: string): User | undefined {
  return readData().users.find((u) => u.id === id);
}

export function saveUser(user: User): void {
  const data = readData();
  const index = data.users.findIndex((u) => u.id === user.id);
  if (index >= 0) {
    data.users[index] = user;
  } else {
    data.users.push(user);
  }
  writeData(data);
}

// ---- Categories ----
export function getCategories(): Category[] {
  return readData().categories;
}

export function saveCategory(category: Category): void {
  const data = readData();
  const index = data.categories.findIndex((c) => c.id === category.id);
  if (index >= 0) {
    data.categories[index] = category;
  } else {
    data.categories.push(category);
  }
  writeData(data);
}

export function deleteCategory(id: string): void {
  const data = readData();
  data.categories = data.categories.filter((c) => c.id !== id);
  writeData(data);
}

// ---- Expenses ----
export function getExpenses(): Expense[] {
  return readData().expenses;
}

export function saveExpense(expense: Expense): void {
  const data = readData();
  const index = data.expenses.findIndex((e) => e.id === expense.id);
  if (index >= 0) {
    data.expenses[index] = expense;
  } else {
    data.expenses.push(expense);
  }
  writeData(data);
}

export function deleteExpense(id: string): void {
  const data = readData();
  data.expenses = data.expenses.filter((e) => e.id !== id);
  writeData(data);
}
