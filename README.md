# 💰 ExpenseTracker — React + TypeScript POC

A fully functional Expense Tracker built with **React 18 + TypeScript (strict mode)** as a proof-of-concept demonstrating proper TypeScript usage with React.

---

## 🚀 Getting Started

### Prerequisites
- Node.js >= 16
- npm or yarn

### Installation

```bash
# 1. Navigate into the project
cd expense-tracker

# 2. Install dependencies
npm install

# 3. Start the dev server
npm start
```

The app opens at **http://localhost:3000**

---

## 🔐 Demo Credentials

| Role  | Email                  | Password  |
|-------|------------------------|-----------|
| Admin | admin@expense.com      | admin123  |
| User  | user@expense.com       | user123   |

---

## 📁 Project Structure

```
src/
├── types/
│   └── index.ts              # All TypeScript interfaces — zero `any`
├── context/
│   ├── AuthContext.tsx        # Auth state via useReducer
│   ├── ExpenseContext.tsx     # Expense state via useReducer
│   └── CategoryContext.tsx   # Category state via useReducer
├── utils/
│   ├── storage.ts            # LocalStorage CRUD (seeds from data.json)
│   ├── validation.ts         # Typed validation helpers
│   └── budget.ts             # Budget summary computation
├── components/
│   ├── auth/
│   │   └── ProtectedRoute.tsx # Typed role-based route guard
│   └── shared/
│       ├── Navbar.tsx
│       ├── BudgetCard.tsx     # Reusable budget progress card
│       ├── ConfirmModal.tsx   # Reusable delete confirmation
│       └── Pagination.tsx     # Reusable pagination
├── pages/
│   ├── LoginPage.tsx
│   ├── RegisterPage.tsx
│   ├── admin/
│   │   ├── AdminDashboard.tsx
│   │   ├── AdminCategories.tsx
│   │   └── AdminExpenses.tsx
│   └── user/
│       ├── UserDashboard.tsx
│       ├── UserExpenses.tsx
│       └── ExpenseForm.tsx
├── styles/
│   └── global.css
├── App.tsx
└── index.tsx

public/
└── data.json                 # Seed data (auto-loaded on first run)
```

---

## 🧩 Key TypeScript Patterns Demonstrated

| Pattern | Where |
|---|---|
| Strict interfaces for all models | `src/types/index.ts` |
| `useReducer` with typed actions | `AuthContext`, `ExpenseContext`, `CategoryContext` |
| Typed event handlers | All form pages |
| Generic reusable components with typed props | `BudgetCard`, `Pagination`, `ConfirmModal` |
| Role-based typed route guards | `ProtectedRoute.tsx` |
| Typed utility functions (zero `any`) | `utils/validation.ts`, `utils/budget.ts` |
| Union types for roles and actions | `UserRole`, `AuthAction`, `ExpenseAction` |
| `Omit<>` utility type | `AuthUser = Omit<User, 'password'>` |

---

## 💾 Data Persistence

All data is saved to **localStorage** (keyed as `expense_tracker_data`). On first load, `public/data.json` is fetched and used as seed data. All CRUD operations update localStorage immediately.

---

## ✅ Features Checklist

### Admin
- [x] Register / Login
- [x] Add, Edit, Delete categories (with icon picker, colour tag, budget, active toggle)
- [x] View all expenses across users with filters
- [x] Monthly budget summary with progress bars and warnings

### User
- [x] Register / Login
- [x] Add expense (title, amount, category, date, note)
- [x] Edit / Delete own expenses with confirmation modal
- [x] Filter expenses by category, month, amount range
- [x] Paginated expense list (8 per page)
- [x] Monthly budget summary per category
- [x] Warning badge at 80% budget usage
- [x] Over-budget rows highlighted in red

### Validation
- [x] Amount: positive, max 2 decimal places
- [x] Date: cannot be future
- [x] Category: required on submit
- [x] TypeScript strict mode: zero `any` types

---

## 📝 Notes

- **TypeScript strict mode** is enabled — `noImplicitAny`, `strictNullChecks` are on
- All form handlers are explicitly typed (no inferred `any`)
- `uuid` library used for generating unique IDs with `@types/uuid`
