import React, { useState, useMemo } from 'react';
import { useExpenses } from '../../context/ExpenseContext';
import { useCategories } from '../../context/CategoryContext';
import { Expense, ExpenseFilters } from '../../types';
import { formatCurrency, formatDate, getMonthYear } from '../../utils/validation';
import Pagination from '../../components/shared/Pagination';
import { getUsers } from '../../utils/storage';

const PAGE_SIZE = 10;

const AdminExpenses: React.FC = () => {
  const { state: expState } = useExpenses();
  const { state: catState } = useCategories();
  const [filters, setFilters] = useState<ExpenseFilters>({ categoryId: '', month: '', minAmount: '', maxAmount: '' });
  const [page, setPage] = useState<number>(1);

  const users = useMemo(() => getUsers(), []);

  const getUserName = (userId: string): string => {
    return users.find((u) => u.id === userId)?.name ?? userId;
  };

  const getCategoryById = (id: string) => catState.categories.find((c) => c.id === id);

  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>): void => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
    setPage(1);
  };

  const filtered: Expense[] = useMemo(() => {
    return expState.expenses
      .filter((e) => {
        if (filters.categoryId && e.categoryId !== filters.categoryId) return false;
        if (filters.month && getMonthYear(e.date) !== filters.month) return false;
        if (filters.minAmount && e.amount < parseFloat(filters.minAmount)) return false;
        if (filters.maxAmount && e.amount > parseFloat(filters.maxAmount)) return false;
        return true;
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [expState.expenses, filters]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const totalAmount = filtered.reduce((s, e) => s + e.amount, 0);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>All Expenses</h1>
          <p className="page-subtitle">{filtered.length} expense(s) — {formatCurrency(totalAmount)} total</p>
        </div>
      </div>

      <div className="filter-bar">
        <select name="categoryId" value={filters.categoryId} onChange={handleFilterChange}>
          <option value="">All Categories</option>
          {catState.categories.map((c) => (
            <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
          ))}
        </select>
        <input name="month" type="month" value={filters.month} onChange={handleFilterChange} placeholder="Month" />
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
              <th>User</th>
              <th>Title</th>
              <th>Category</th>
              <th>Amount</th>
              <th>Date</th>
              <th>Note</th>
            </tr>
          </thead>
          <tbody>
            {paginated.length === 0 ? (
              <tr><td colSpan={6} className="empty-row">No expenses found for the selected filters.</td></tr>
            ) : (
              paginated.map((exp) => {
                const cat = getCategoryById(exp.categoryId);
                return (
                  <tr key={exp.id}>
                    <td>{getUserName(exp.userId)}</td>
                    <td className="font-medium">{exp.title}</td>
                    <td>
                      {cat ? (
                        <span className="category-badge" style={{ backgroundColor: cat.colour + '33', color: cat.colour }}>
                          {cat.icon} {cat.name}
                        </span>
                      ) : '—'}
                    </td>
                    <td className="amount-cell">{formatCurrency(exp.amount)}</td>
                    <td>{formatDate(exp.date)}</td>
                    <td className="note-cell">{exp.note || '—'}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
    </div>
  );
};

export default AdminExpenses;
