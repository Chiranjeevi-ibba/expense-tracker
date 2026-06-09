import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Navbar: React.FC = () => {
  const { state, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = (): void => {
    logout();
    navigate('/login');
  };

  const isAdmin = state.user?.role === 'admin';

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <span className="logo-icon">💰</span>
        <Link to={isAdmin ? '/admin' : '/user'}>ExpenseTracker</Link>
      </div>

      <div className="navbar-links">
        {isAdmin ? (
          <>
            <Link to="/admin" className="nav-link">Dashboard</Link>
            <Link to="/admin/categories" className="nav-link">Categories</Link>
            <Link to="/admin/expenses" className="nav-link">All Expenses</Link>
          </>
        ) : (
          <>
            <Link to="/user" className="nav-link">Dashboard</Link>
            <Link to="/user/expenses" className="nav-link">My Expenses</Link>
            <Link to="/user/add-expense" className="nav-link">Add Expense</Link>
          </>
        )}
      </div>

      <div className="navbar-user">
        <span className="user-badge">{state.user?.role === 'admin' ? '🛡️ Admin' : '👤 User'}</span>
        <span className="user-name">{state.user?.name}</span>
        <button onClick={handleLogout} className="btn btn-outline btn-sm">
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
