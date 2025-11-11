// src/utils/calculations.js
import { parseISO, isSameMonth, isWithinInterval } from 'date-fns';

/** Баланс = доходы - расходы */
export function calculateBalance(transactions) {
  const income = transactions
    .filter(t => t.type === 'income')
    .reduce((s, t) => s + Number(t.amount || 0), 0);

  const expense = transactions
    .filter(t => t.type === 'expense')
    .reduce((s, t) => s + Number(t.amount || 0), 0);

  return income - expense;
}

/**
 * Группировка расходов по категориям.
 * По умолчанию — ТЕКУЩИЙ МЕСЯЦ.
 * Можно передать диапазон: { start, end } (Date)
 */
export function groupExpensesByCategory(transactions, range) {
  const now = new Date();

  const inRange = (d) => {
    if (range?.start && range?.end) {
      return isWithinInterval(d, { start: range.start, end: range.end });
    }
    return isSameMonth(d, now); // дефолт — текущий месяц
  };

  const map = new Map();
  for (const t of transactions) {
    if (t.type !== 'expense') continue;
    const d = typeof t.date === 'string' ? parseISO(t.date) : new Date(t.date);
    if (!inRange(d)) continue;
    const key = t.category || 'Другое';
    map.set(key, (map.get(key) || 0) + Number(t.amount || 0));
  }

  return Array.from(map, ([category, amount]) => ({ category, amount }));
}
