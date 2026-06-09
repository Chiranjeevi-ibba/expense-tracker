import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useExpenses } from '../../context/ExpenseContext';
import { useCategories } from '../../context/CategoryContext';
import { computeBudgetSummaries } from '../../utils/budget';
import { currentMonthYear, formatCurrency, formatDate } from '../../utils/validation';
import BudgetCard from '../../components/shared/BudgetCard';

const UserDashboard: React.FC = () => {
  const { state: authState } = useAuth();
  const { state: expState } = useExpenses();
  const { state: catState } = useCategories();
  const [selectedMonth, setSelectedMonth] = useState<string>(currentMonthYear());

  const userId = authState.user?.id ?? '';

  const summaries = useMemo(
    () => computeBudgetSummaries(catState.categories, expState.expenses, userId, selectedMonth),
    [catState.categories, expState.expenses, userId, selectedMonth]
  );

  const myExpenses = expState.expenses
    .filter((e) => e.userId === userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const totalSpent = summaries.reduce((s, b) => s + b.spent, 0);
  const totalBudgeted = summaries.reduce((s, b) => s + b.budgeted, 0);
  const warningCount = summaries.filter((s) => s.isWarning || s.isOverBudget).length;

  const getCategoryById = (id: string) => catState.categories.find((c) => c.id === id);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Hello, {authState.user?.name} 👋</h1>
          <p className="page-subtitle">Here's your spending overview</p>
        </div>
        <div className="header-actions">
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="month-picker"
          />
          <Link to="/user/add-expense" className="btn btn-primary">+ Add Expense</Link>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-icon">📊</span>
          <div>
            <p className="stat-label">Monthly Budget</p>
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
            <p className={`stat-big ${totalBudgeted - totalSpent < 0 ? 'text-danger' : 'text-success'}`}>
              {formatCurrency(totalBudgeted - totalSpent)}
            </p>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-icon">⚠️</span>
          <div>
            <p className="stat-label">Budget Alerts</p>
            <p className={`stat-big ${warningCount > 0 ? 'text-danger' : 'text-success'}`}>{warningCount}</p>
          </div>
        </div>
      </div>

      <div className="section">
        <div className="section-header">
          <h2>Budget by Category</h2>
        </div>
        {summaries.length === 0 ? (
          <div className="empty-state">No categories available.</div>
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
          <h2>Recent Expenses</h2>
          <Link to="/user/expenses" className="btn btn-outline btn-sm">View All</Link>
        </div>
        {myExpenses.length === 0 ? (
          <div className="empty-state">No expenses yet. <Link to="/user/add-expense">Add one!</Link></div>
        ) : (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Amount</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {myExpenses.map((exp) => {
                  const cat = getCategoryById(exp.categoryId);
                  return (
                    <tr key={exp.id}>
                      <td className="font-medium">{exp.title}</td>
                      <td>
                        {cat && (
                          <span className="category-badge" style={{ backgroundColor: cat.colour + '33', color: cat.colour }}>
                            {cat.icon} {cat.name}
                          </span>
                        )}
                      </td>
                      <td className="amount-cell">{formatCurrency(exp.amount)}</td>
                      <td>{formatDate(exp.date)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserDashboard;
