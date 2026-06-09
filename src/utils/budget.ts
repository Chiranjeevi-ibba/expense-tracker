import { Category, Expense, BudgetSummary } from '../types';
import { getMonthYear } from './validation';

export function computeBudgetSummaries(
  categories: Category[],
  expenses: Expense[],
  userId: string | null, // null = all users (admin view)
  monthYear: string      // "YYYY-MM"
): BudgetSummary[] {
  const activeCategories = categories.filter((c) => c.active);

  return activeCategories.map((category) => {
    const filtered = expenses.filter((e) => {
      const matchUser = userId ? e.userId === userId : true;
      const matchMonth = getMonthYear(e.date) === monthYear;
      const matchCat = e.categoryId === category.id;
      return matchUser && matchMonth && matchCat;
    });

    const spent = filtered.reduce((sum, e) => sum + e.amount, 0);
    const budgeted = category.monthlyBudget;
    const remaining = budgeted - spent;
    const percentage = budgeted > 0 ? Math.min((spent / budgeted) * 100, 100) : 0;

    return {
      category,
      budgeted,
      spent,
      remaining,
      percentage,
      isWarning: percentage >= 80 && percentage < 100,
      isOverBudget: spent > budgeted,
    };
  });
}
