import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ExpenseProvider } from './context/ExpenseContext';
import { CategoryProvider } from './context/CategoryContext';
import { initStorage, getExpenses, getCategories } from './utils/storage';
import { Expense, Category } from './types';

import ProtectedRoute from './components/auth/ProtectedRoute';
import Navbar from './components/shared/Navbar';

import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminCategories from './pages/admin/AdminCategories';
import AdminExpenses from './pages/admin/AdminExpenses';
import UserDashboard from './pages/user/UserDashboard';
import UserExpenses from './pages/user/UserExpenses';
import ExpenseForm from './pages/user/ExpenseForm';

const AppRoutes: React.FC<{ initialExpenses: Expense[]; initialCategories: Category[] }> = ({
  initialExpenses,
  initialCategories,
}) => {
  return (
    <ExpenseProvider initialExpenses={initialExpenses}>
      <CategoryProvider initialCategories={initialCategories}>
        <BrowserRouter>
          <Routes>
            {/* Public routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Admin routes */}
            <Route element={<ProtectedRoute allowedRole="admin" />}>
              <Route
                path="/admin"
                element={
                  <>
                    <Navbar />
                    <AdminDashboard />
                  </>
                }
              />
              <Route
                path="/admin/categories"
                element={
                  <>
                    <Navbar />
                    <AdminCategories />
                  </>
                }
              />
              <Route
                path="/admin/expenses"
                element={
                  <>
                    <Navbar />
                    <AdminExpenses />
                  </>
                }
              />
            </Route>

            {/* User routes */}
            <Route element={<ProtectedRoute allowedRole="user" />}>
              <Route
                path="/user"
                element={
                  <>
                    <Navbar />
                    <UserDashboard />
                  </>
                }
              />
              <Route
                path="/user/expenses"
                element={
                  <>
                    <Navbar />
                    <UserExpenses />
                  </>
                }
              />
              <Route
                path="/user/add-expense"
                element={
                  <>
                    <Navbar />
                    <ExpenseForm />
                  </>
                }
              />
              <Route
                path="/user/edit-expense/:id"
                element={
                  <>
                    <Navbar />
                    <ExpenseForm />
                  </>
                }
              />
            </Route>

            {/* Fallback */}
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </BrowserRouter>
      </CategoryProvider>
    </ExpenseProvider>
  );
};

const App: React.FC = () => {
  const [ready, setReady] = useState<boolean>(false);
  const [initialExpenses, setInitialExpenses] = useState<Expense[]>([]);
  const [initialCategories, setInitialCategories] = useState<Category[]>([]);

  useEffect(() => {
    initStorage().then(() => {
      setInitialExpenses(getExpenses());
      setInitialCategories(getCategories());
      setReady(true);
    });
  }, []);

  if (!ready) {
    return (
      <div className="app-loading">
        <span className="logo-icon">💰</span>
        <p>Loading ExpenseTracker…</p>
      </div>
    );
  }

  return (
    <AuthProvider>
      <AppRoutes initialExpenses={initialExpenses} initialCategories={initialCategories} />
    </AuthProvider>
  );
};

export default App;
