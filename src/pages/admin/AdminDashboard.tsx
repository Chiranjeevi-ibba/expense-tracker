import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useExpenses } from '../../context/ExpenseContext';
import { useCategories } from '../../context/CategoryContext';
import { computeBudgetSummaries } from '../../utils/budget';
import { currentMonthYear, formatCurrency } from '../../utils/validation';
import BudgetCard from '../../components/shared/BudgetCard';

const AdminDashboard: React.FC = () => {
  const { state: expState } = useExpenses();
  const { state: catState } = useCategories();
  const [selectedMonth, setSelectedMonth] = useState<string>(currentMonthYear());

  const summaries = useMemo(
    () => computeBudgetSummaries(catState.categories, expState.expenses, null, selectedMonth),
    [catState.categories, expState.expenses, selectedMonth]
  );

  const totalBudgeted = summaries.reduce((s, b) => s + b.budgeted, 0);
  const totalSpent = summaries.reduce((s, b) => s + b.spent, 0);
  const totalExpenses = expState.expenses.length;
  const totalUsers = 'N/A'; // no access to users in this context by design

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p className="page-subtitle">Overview of all expenses and budget status</p>
        </div>
        <div className="header-actions">
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="month-picker"
          />
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-icon">📊</span>
          <div>
            <p className="stat-label">Total Budget</p>
            <p className="stat-big">{formatCurrency(totalBudgeted)}</p>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-icon">💸</span>
          <div>
            <p className="stat-label">Total Spent</p>
            <p className="stat-big text-danger">{formatCurrency(totalSpent)}</p>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-icon">✅</span>
          <div>
            <p className="stat-label">Remaining</p>
            <p className="stat-big text-success">{formatCurrency(totalBudgeted - totalSpent)}</p>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-icon">🧾</span>
          <div>
            <p className="stat-label">Total Expenses</p>
            <p className="stat-big">{totalExpenses}</p>
          </div>
        </div>
      </div>

      <div className="section">
        <div className="section-header">
          <h2>Budget Summary by Category</h2>
          <Link to="/admin/categories" className="btn btn-primary btn-sm">Manage Categories</Link>
        </div>
        {summaries.length === 0 ? (
          <div className="empty-state">No active categories found.</div>
        ) : (
          <div className="cards-grid">
            {summaries.map((s) => (
              <BudgetCard key={s.category.id} summary={s} />
            ))}
          </div>
        )}
      </div>

      <div className="section">
        <div className="section-header">
          <h2>Quick Actions</h2>
        </div>
        <div className="quick-actions">
          <Link to="/admin/categories" className="action-card">
            <span>🏷️</span>
            <p>Manage Categories</p>
          </Link>
          <Link to="/admin/expenses" className="action-card">
            <span>📋</span>
            <p>View All Expenses</p>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
