import React from 'react';
import { BudgetSummary } from '../../types';
import { formatCurrency } from '../../utils/validation';

interface BudgetCardProps {
  summary: BudgetSummary;
}

const BudgetCard: React.FC<BudgetCardProps> = ({ summary }) => {
  const { category, budgeted, spent, remaining, percentage, isWarning, isOverBudget } = summary;

  const barClass = isOverBudget
    ? 'progress-bar over-budget'
    : isWarning
    ? 'progress-bar warning'
    : 'progress-bar normal';

  const cardClass = `budget-card ${isOverBudget ? 'card-over' : isWarning ? 'card-warning' : ''}`;

  return (
    <div className={cardClass}>
      <div className="budget-card-header">
        <div className="cat-info">
          <span className="cat-icon">{category.icon}</span>
          <span className="cat-name">{category.name}</span>
        </div>
        {isOverBudget && <span className="badge badge-danger">Over Budget!</span>}
        {isWarning && !isOverBudget && <span className="badge badge-warning">⚠️ {percentage.toFixed(0)}% used</span>}
      </div>

      <div className="progress-track">
        <div
          className={barClass}
          style={{
            width: `${Math.min(percentage, 100)}%`,
            backgroundColor: isOverBudget ? '#ef4444' : isWarning ? '#f59e0b' : category.colour,
          }}
        />
      </div>

      <div className="budget-stats">
        <div className="stat">
          <span className="stat-label">Budgeted</span>
          <span className="stat-value">{formatCurrency(budgeted)}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Spent</span>
          <span className={`stat-value ${isOverBudget ? 'text-danger' : ''}`}>
            {formatCurrency(spent)}
          </span>
        </div>
        <div className="stat">
          <span className="stat-label">Remaining</span>
          <span className={`stat-value ${remaining < 0 ? 'text-danger' : 'text-success'}`}>
            {formatCurrency(remaining)}
          </span>
        </div>
      </div>
    </div>
  );
};

export default BudgetCard;
