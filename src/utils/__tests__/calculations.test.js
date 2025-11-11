import { describe, it, expect } from 'vitest';
import { calculateBalance, groupExpensesByCategory } from '../calculations.js';
import { getFinancialMetrics } from '../financeCalculations.js';


const make = (over) => ({
  id: String(Math.random()),
  type: 'expense',
  amount: 1000,
  category: 'Other',
  date: new Date().toISOString(),
  note: '',
  ...over,
});

describe('calculations', () => {
  it('calculateBalance: income - expense', () => {
    const tx = [
      make({ type: 'income', amount: 200 }),
      make({ type: 'expense', amount: 50 }),
      make({ type: 'income', amount: 30 }),
    ];
    expect(calculateBalance(tx)).toBe(180);
  });

  it('groupExpensesByCategory (только расходы текущего месяца)', () => {
    const now = new Date();
    const sameMonth = new Date(now.getFullYear(), now.getMonth(), 5).toISOString();
    const prevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 5).toISOString();

    const tx = [
      make({ type: 'expense', category: 'Food', amount: 100, date: sameMonth }),
      make({ type: 'expense', category: 'Food', amount: 50, date: sameMonth }),
      make({ type: 'expense', category: 'Transport', amount: 70, date: sameMonth }),
      make({ type: 'expense', category: 'Food', amount: 999, date: prevMonth }), // игнор
      make({ type: 'income', amount: 1000, date: sameMonth }), // игнор
    ];
    const res = groupExpensesByCategory(tx);
    // ожидания: Food: 150, Transport: 70
    const food = res.find(x => x.category === 'Food')?.amount ?? 0;
    const transport = res.find(x => x.category === 'Transport')?.amount ?? 0;
    expect(food).toBe(150);
    expect(transport).toBe(70);
  });

  it('getFinancialMetrics: savingsRate корректен', () => {
    const now = new Date();
    const d = new Date(now.getFullYear(), now.getMonth(), 10).toISOString();
    const tx = [
      make({ type: 'income', amount: 100, date: d }),
      make({ type: 'expense', amount: 40, date: d }),
    ];
    const m = getFinancialMetrics(tx);
    expect(m.monthlyIncome).toBe(100);
    expect(m.monthlyExpenses).toBe(40);
    expect(m.totalBalance).toBe(60);
    expect(Math.round(m.savingsRate)).toBe(60); // 60%
  });
});
