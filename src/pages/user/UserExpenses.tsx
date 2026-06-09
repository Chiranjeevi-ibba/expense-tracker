import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useExpenses } from '../../context/ExpenseContext';
import { useCategories } from '../../context/CategoryContext';
import { Expense, ExpenseFilters } from '../../types';
import { formatCurrency, formatDate, getMonthYear } from '../../utils/validation';
import { computeBudgetSummaries } from '../../utils/budget';
import { currentMonthYear } from '../../utils/validation';
import ConfirmModal from '../../components/shared/ConfirmModal';
import Pagination from '../../components/shared/Pagination';

const PAGE_SIZE = 8;

const UserExpenses: React.FC = () => {
  const { state: authState } = useAuth();
  const { state: expState, dispatch: expDispatch } = useExpenses();
  const { state: catState } = useCategories();

  const [filters, setFilters] = useState<ExpenseFilters>({ categoryId: '', month: currentMonthYear(), minAmount: '', maxAmount: '' });
  const [page, setPage] = useState<number>(1);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const userId = authState.user?.id ?? '';

  const getCategoryById = (id: string) => catState.categories.find((c) => c.id === id);

  const summaries = useMemo(
    () => computeBudgetSummaries(catState.categories, expState.expenses, userId, filters.month || currentMonthYear()),
    [catState.categories, expState.expenses, userId, filters.month]
  );

  const filtered: Expense[] = useMemo(() => {
    return expState.expenses
      .filter((e) => {
        if (e.userId !== userId) return false;
        if (filters.categoryId && e.categoryId !== filters.categoryId) return false;
        if (filters.month && getMonthYear(e.date) !== filters.month) return false;
        if (filters.minAmount && e.amount < parseFloat(filters.minAmount)) return false;
        if (filters.maxAmount && e.amount > parseFloat(filters.maxAmount)) return false;
        return true;
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [expState.expenses, userId, filters]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>): void => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
    setPage(1);
  };

  const handleDelete = (): void => {
    if (deleteId) {
      expDispatch({ type: 'DELETE_EXPENSE', payload: deleteId });
      setDeleteId(null);
    }
  };

  const isOverBudget = (exp: Expense): boolean => {
    const summary = summaries.find((s) => s.category.id === exp.categoryId);
    return summary?.isOverBudget ?? false;
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>My Expenses</h1>
          <p className="page-subtitle">{filtered.length} expense(s) found</p>
        </div>
        <Link to="/user/add-expense" className="btn btn-primary">+ Add Expense</Link>
      </div>

      <div className="filter-bar">
        <select name="categoryId" value={filters.categoryId} onChange={handleFilterChange}>
          <option value="">All Categories</option>
          {catState.categories.map((c) => (
            <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
          ))}
        </select>
        <input name="month" type="month" value={filters.month} onChange={handleFilterChange} />
        <input name="minAmount" type="number" min="0" placeholder="Min ₹" value={filters.minAmount} onChange={handleFilterChange} />
        <input name="maxAmount" type="number" min="0" placeholder="Max ₹" value={filters.maxAmount} onChange={handleFilterChange} />
        <button className="btn btn-outline btn-sm" onClick={() => { setFilters({ categoryId: '', month: '', minAmount: '', maxAmount: '' }); setPage(1); }}>
          Clear
        </button>
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Amount</th>
              <th>Category</th>
              <th>Date</th>
              <th>Note</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginated.length === 0 ? (
              <tr><td colSpan={6} className="empty-row">No expenses found. <Link to="/user/add-expense">Add one!</Link></td></tr>
            ) : (
              paginated.map((exp) => {
                const cat = getCategoryById(exp.categoryId);
                const overBudget = isOverBudget(exp);
                return (
                  <tr key={exp.id} className={overBudget ? 'row-over-budget' : ''}>
                    <td className="font-medium">
                      {exp.title}
                      {overBudget && <span className="inline-badge badge-danger ml-1">Over Budget</span>}
                    </td>
                    <td className={`amount-cell ${overBudget ? 'text-danger' : ''}`}>{formatCurrency(exp.amount)}</td>
                    <td>
                      {cat ? (
                        <span className="category-badge" style={{ backgroundColor: cat.colour + '33', color: cat.colour }}>
                          {cat.icon} {cat.name}
                        </span>
                      ) : '—'}
                    </td>
                    <td>{formatDate(exp.date)}</td>
                    <td className="note-cell">{exp.note || '—'}</td>
                    <td>
                      <div className="row-actions">
                        <Link to={`/user/edit-expense/${exp.id}`} className="btn btn-sm btn-outline">Edit</Link>
                        <button className="btn btn-sm btn-danger" onClick={() => setDeleteId(exp.id)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />

      {deleteId && (
        <ConfirmModal
          message="Are you sure you want to delete this expense?"
          onConfirm={handleDelete}
          onCancel={() => setDeleteId(null)}
        />
      )}
    </div>
  );
};

export default UserExpenses;
