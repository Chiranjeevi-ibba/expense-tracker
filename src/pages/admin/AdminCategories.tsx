import React, { useState } from 'react';
import { useCategories } from '../../context/CategoryContext';
import { Category, CategoryPayload } from '../../types';
import { v4 as uuidv4 } from 'uuid';
import ConfirmModal from '../../components/shared/ConfirmModal';

const EMPTY_FORM: CategoryPayload = {
  name: '',
  icon: '📦',
  colour: '#6366f1',
  monthlyBudget: 0,
  active: true,
};

type FormErrors = Partial<Record<keyof CategoryPayload, string>>;

const ICON_OPTIONS = ['🍔', '🚗', '🛍️', '🎬', '🏥', '📚', '✈️', '💡', '🏠', '👗', '🎮', '💄', '📦'];

const AdminCategories: React.FC = () => {
  const { state, dispatch } = useCategories();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState<boolean>(false);
  const [form, setForm] = useState<CategoryPayload>(EMPTY_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const validate = (): boolean => {
    const newErrors: FormErrors = {};
    if (!form.name.trim()) newErrors.name = 'Category name is required';
    if (form.monthlyBudget <= 0) newErrors.monthlyBudget = 'Budget must be greater than 0';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>): void => {
    const { name, value, type } = e.target;
    const checked = type === 'checkbox' ? (e.target as HTMLInputElement).checked : undefined;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : name === 'monthlyBudget' ? parseFloat(value) || 0 : value,
    }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleIconSelect = (icon: string): void => {
    setForm((prev) => ({ ...prev, icon }));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    if (!validate()) return;

    if (editingId) {
      const updated: Category = { ...form, id: editingId, createdAt: '' };
      // preserve original createdAt
      const original = state.categories.find((c) => c.id === editingId);
      if (original) updated.createdAt = original.createdAt;
      dispatch({ type: 'UPDATE_CATEGORY', payload: updated });
    } else {
      const newCat: Category = {
        ...form,
        id: uuidv4(),
        createdAt: new Date().toISOString(),
      };
      dispatch({ type: 'ADD_CATEGORY', payload: newCat });
    }
    resetForm();
  };

  const handleEdit = (cat: Category): void => {
    setEditingId(cat.id);
    setForm({
      name: cat.name,
      icon: cat.icon,
      colour: cat.colour,
      monthlyBudget: cat.monthlyBudget,
      active: cat.active,
    });
    setShowForm(true);
  };

  const handleDeleteConfirm = (): void => {
    if (deleteId) {
      dispatch({ type: 'DELETE_CATEGORY', payload: deleteId });
      setDeleteId(null);
    }
  };

  const resetForm = (): void => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setErrors({});
    setShowForm(false);
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Categories</h1>
          <p className="page-subtitle">Manage expense categories and monthly budgets</p>
        </div>
        <button className="btn btn-primary" onClick={() => { resetForm(); setShowForm(true); }}>
          + Add Category
        </button>
      </div>

      {showForm && (
        <div className="form-card">
          <h3>{editingId ? 'Edit Category' : 'New Category'}</h3>
          <form onSubmit={handleSubmit} noValidate>
            <div className="form-row">
              <div className="form-group">
                <label>Category Name</label>
                <input name="name" type="text" placeholder="e.g. Food & Dining" value={form.name} onChange={handleChange} className={errors.name ? 'input-error' : ''} />
                {errors.name && <span className="error-text">{errors.name}</span>}
              </div>
              <div className="form-group">
                <label>Monthly Budget (₹)</label>
                <input name="monthlyBudget" type="number" min="1" step="0.01" placeholder="5000" value={form.monthlyBudget || ''} onChange={handleChange} className={errors.monthlyBudget ? 'input-error' : ''} />
                {errors.monthlyBudget && <span className="error-text">{errors.monthlyBudget}</span>}
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Colour Tag</label>
                <input name="colour" type="color" value={form.colour} onChange={handleChange} className="colour-picker" />
              </div>
              <div className="form-group">
                <label>Active</label>
                <label className="toggle">
                  <input name="active" type="checkbox" checked={form.active} onChange={handleChange} />
                  <span className="toggle-slider" />
                  <span>{form.active ? 'Active' : 'Inactive'}</span>
                </label>
              </div>
            </div>

            <div className="form-group">
              <label>Icon</label>
              <div className="icon-picker">
                {ICON_OPTIONS.map((ic) => (
                  <button
                    key={ic}
                    type="button"
                    className={`icon-btn ${form.icon === ic ? 'selected' : ''}`}
                    onClick={() => handleIconSelect(ic)}
                  >
                    {ic}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-actions">
              <button type="button" className="btn btn-outline" onClick={resetForm}>Cancel</button>
              <button type="submit" className="btn btn-primary">{editingId ? 'Update' : 'Create'} Category</button>
            </div>
          </form>
        </div>
      )}

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Icon</th>
              <th>Name</th>
              <th>Colour</th>
              <th>Monthly Budget</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {state.categories.length === 0 ? (
              <tr><td colSpan={6} className="empty-row">No categories yet. Add one!</td></tr>
            ) : (
              state.categories.map((cat) => (
                <tr key={cat.id}>
                  <td className="icon-cell">{cat.icon}</td>
                  <td className="font-medium">{cat.name}</td>
                  <td>
                    <span className="colour-dot" style={{ backgroundColor: cat.colour }} />
                    {cat.colour}
                  </td>
                  <td>₹{cat.monthlyBudget.toLocaleString('en-IN')}</td>
                  <td>
                    <span className={`badge ${cat.active ? 'badge-success' : 'badge-neutral'}`}>
                      {cat.active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <div className="row-actions">
                      <button className="btn btn-sm btn-outline" onClick={() => handleEdit(cat)}>Edit</button>
                      <button className="btn btn-sm btn-danger" onClick={() => setDeleteId(cat.id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {deleteId && (
        <ConfirmModal
          message="Are you sure you want to delete this category? This cannot be undone."
          onConfirm={handleDeleteConfirm}
          onCancel={() => setDeleteId(null)}
        />
      )}
    </div>
  );
};

export default AdminCategories;
