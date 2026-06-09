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
