// src/utils/financeCalculations.js
import { parseISO, isSameMonth } from 'date-fns';

export function getFinancialMetrics(transactions) {
  const now = new Date();
  const monthly = transactions.filter(t => {
    const d = typeof t.date === 'string' ? parseISO(t.date) : new Date(t.date);
    return isSameMonth(d, now);
  });

  const income = monthly.filter(t => t.type === 'income')
    .reduce((s, t) => s + Number(t.amount || 0), 0);

  const expenses = monthly.filter(t => t.type === 'expense')
    .reduce((s, t) => s + Number(t.amount || 0), 0);

  return {
    totalBalance: income - expenses,
    monthlyIncome: income,
    monthlyExpenses: expenses,
    savingsRate: income > 0 ? ((income - expenses) / income) * 100 : 0
  };
}
