import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useExpenses } from '../../context/ExpenseContext';
import { useCategories } from '../../context/CategoryContext';
import { ExpensePayload } from '../../types';
import { isValidAmount, isNotFutureDate, todayString } from '../../utils/validation';
import { v4 as uuidv4 } from 'uuid';

type FormErrors = Partial<Record<keyof ExpensePayload, string>>;

const ExpenseForm: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id?: string }>();
  const isEditing = Boolean(id);

  const { state: authState } = useAuth();
  const { state: expState, dispatch: expDispatch } = useExpenses();
  const { state: catState } = useCategories();

  const [form, setForm] = useState<ExpensePayload>({
    title: '',
    amount: 0,
    categoryId: '',
    date: todayString(),
    note: '',
  });
  const [amountStr, setAmountStr] = useState<string>('');
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    if (isEditing && id) {
      const existing = expState.expenses.find((e) => e.id === id);
      if (existing) {
        setForm({
          title: existing.title,
          amount: existing.amount,
          categoryId: existing.categoryId,
          date: existing.date,
          note: existing.note,
        });
        setAmountStr(existing.amount.toString());
      }
    }
  }, [id, isEditing, expState.expenses]);

  const activeCategories = catState.categories.filter((c) => c.active);

  const validate = (): boolean => {
    const newErrors: FormErrors = {};
    if (!form.title.trim()) newErrors.title = 'Title is required';
    if (!amountStr) newErrors.amount = 'Amount is required';
    else if (!isValidAmount(amountStr)) newErrors.amount = 'Must be a positive number with up to 2 decimal places';
    if (!form.categoryId) newErrors.categoryId = 'Please select a category';
    if (!form.date) newErrors.date = 'Date is required';
    else if (!isNotFutureDate(form.date)) newErrors.date = 'Date cannot be in the future';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>): void => {
    const { name, value } = e.target;
    if (name === 'amount') {
      setAmountStr(value);
      setErrors((prev) => ({ ...prev, amount: '' }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    if (!validate()) return;

    const finalForm: ExpensePayload = { ...form, amount: parseFloat(parseFloat(amountStr).toFixed(2)) };

    if (isEditing && id) {
      const original = expState.expenses.find((ex) => ex.id === id);
      if (original) {
        expDispatch({
          type: 'UPDATE_EXPENSE',
          payload: { ...original, ...finalForm },
        });
      }
    } else {
      expDispatch({
        type: 'ADD_EXPENSE',
        payload: {
          id: uuidv4(),
          userId: authState.user?.id ?? '',
          ...finalForm,
          createdAt: new Date().toISOString(),
        },
      });
    }
    navigate('/user/expenses');
  };

  return (
    <div className="page page-narrow">
      <div className="page-header">
        <div>
          <h1>{isEditing ? 'Edit Expense' : 'Add Expense'}</h1>
          <p className="page-subtitle">{isEditing ? 'Update the expense details' : 'Log a new expense entry'}</p>
        </div>
      </div>

      <div className="form-card">
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="title">Title</label>
            <input
              id="title"
              name="title"
              type="text"
              placeholder="e.g. Lunch at Domino's"
              value={form.title}
              onChange={handleChange}
              className={errors.title ? 'input-error' : ''}
            />
            {errors.title && <span className="error-text">{errors.title}</span>}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="amount">Amount (₹)</label>
              <input
                id="amount"
                name="amount"
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                value={amountStr}
                onChange={handleChange}
                className={errors.amount ? 'input-error' : ''}
              />
              {errors.amount && <span className="error-text">{errors.amount}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="date">Date</label>
              <input
                id="date"
                name="date"
                type="date"
                value={form.date}
                max={todayString()}
                onChange={handleChange}
                className={errors.date ? 'input-error' : ''}
              />
              {errors.date && <span className="error-text">{errors.date}</span>}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="categoryId">Category</label>
            <select
              id="categoryId"
              name="categoryId"
              value={form.categoryId}
              onChange={handleChange}
              className={errors.categoryId ? 'input-error' : ''}
            >
              <option value="">— Select a category —</option>
              {activeCategories.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.icon} {cat.name}</option>
              ))}
            </select>
            {errors.categoryId && <span className="error-text">{errors.categoryId}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="note">Note <span className="optional">(optional)</span></label>
            <textarea
              id="note"
              name="note"
              rows={3}
              placeholder="Any additional notes…"
              value={form.note}
              onChange={handleChange}
            />
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-outline" onClick={() => navigate('/user/expenses')}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {isEditing ? 'Update Expense' : 'Add Expense'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ExpenseForm;
