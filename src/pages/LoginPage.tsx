import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getUsers } from '../utils/storage';
import { isValidEmail } from '../utils/validation';
import { LoginPayload } from '../types';

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [form, setForm] = useState<LoginPayload>({ email: '', password: '' });
  const [errors, setErrors] = useState<Partial<LoginPayload>>({});
  const [apiError, setApiError] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  const validate = (): boolean => {
    const newErrors: Partial<LoginPayload> = {};
    if (!form.email) newErrors.email = 'Email is required';
    else if (!isValidEmail(form.email)) newErrors.email = 'Invalid email format';
    if (!form.password) newErrors.password = 'Password is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const { name, value } = e.target;
    const fieldName = name as keyof LoginPayload;
    setForm((prev: LoginPayload) => ({ ...prev, [fieldName]: value }));
    setErrors((prev: Partial<LoginPayload>) => ({ ...prev, [fieldName]: '' }));
    setApiError('');
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);

    // Simulate async (local storage lookup)
    setTimeout(() => {
      const users = getUsers();
      const found = users.find(
        (u: { email: string; password: string }) => u.email === form.email && u.password === form.password
      );

      if (!found) {
        setApiError('Invalid email or password.');
        setLoading(false);
        return;
      }

      const { password: _pwd, ...authUser } = found;
      login(authUser);
      navigate(authUser.role === 'admin' ? '/admin' : '/user');
      setLoading(false);
    }, 400);
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <span className="logo-icon">💰</span>
          <h1>ExpenseTracker</h1>
        </div>
        <h2 className="auth-title">Welcome back</h2>
        <p className="auth-subtitle">Sign in to your account</p>

        {apiError && <div className="alert alert-error">{apiError}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange}
              className={errors.email ? 'input-error' : ''}
              autoComplete="email"
            />
            {errors.email && <span className="error-text">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              placeholder="••••••••"
              value={form.password}
              onChange={handleChange}
              className={errors.password ? 'input-error' : ''}
              autoComplete="current-password"
            />
            {errors.password && <span className="error-text">{errors.password}</span>}
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <p className="auth-footer">
          Don't have an account?{' '}
          <Link to="/register">Create one</Link>
        </p>

        <div className="demo-credentials">
          <p><strong>Demo credentials:</strong></p>
          <p>Admin: admin@expense.com / admin123</p>
          <p>User: user@expense.com / user123</p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
