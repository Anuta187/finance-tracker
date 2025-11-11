import { describe, it, expect } from 'vitest';
import {
    calculateBalance,
    filterByRange,
    groupExpensesByCategory,
    metricsInRange,
    cashflowSeries,
} from '../calculations.js';

const make = (over = {}) => ({
    id: crypto.randomUUID?.() ?? String(Math.random()),
    type: 'expense',
    amount: 100,
    category: 'Other',
    date: new Date().toISOString(),
    note: '',
    ...over,
});

describe('calculations', () => {
    it('calculateBalance = income - expense', () => {
        const tx = [ make({ type:'income', amount:200 }), make({ type:'expense', amount:50 }) ];
        expect(calculateBalance(tx)).toBe(150);
    });

    it('filterByRange включает границы', () => {
        const d1 = new Date('2024-01-10T00:00:00.000Z');
        const d2 = new Date('2024-01-15T00:00:00.000Z');
        const inStart = make({ date: d1.toISOString() });
        const inEnd   = make({ date: d2.toISOString() });
        const mid     = make({ date: '2024-01-12T00:00:00.000Z' });
        const out     = make({ date: '2024-01-20T00:00:00.000Z' });

        const res = filterByRange([inStart, inEnd, mid, out], d1, d2);
        expect(res).toHaveLength(3);
        expect(res.map(t => t.date)).toEqual([inStart.date, inEnd.date, mid.date].sort());
    });

    it('groupExpensesByCategory по умолчанию текущий месяц', () => {
        const now = new Date();
        const same = new Date(now.getFullYear(), now.getMonth(), 5).toISOString();
        const prev = new Date(now.getFullYear(), now.getMonth()-1, 5).toISOString();

        const tx = [
            make({ type:'expense', category:'Food', amount:50, date:same }),
            make({ type:'expense', category:'Food', amount:70, date:same }),
            make({ type:'expense', category:'Transport', amount:20, date:same }),
            make({ type:'expense', category:'Food', amount:999, date:prev }), // игнор
            make({ type:'income', amount:1000, date:same }), // игнор
        ];

        const res = groupExpensesByCategory(tx);
        const by = Object.fromEntries(res.map(x => [x.category, x.amount]));
        expect(by.Food).toBe(120);
        expect(by.Transport).toBe(20);
        expect(by.Other ?? 0).toBe(0);
    });

    it('metricsInRange считает income/expense/balance/savingsRate', () => {
        const start = new Date('2024-02-01');
        const end   = new Date('2024-02-29');
        const tx = [
            make({ type:'income', amount:100, date:'2024-02-10' }),
            make({ type:'expense', amount:40,  date:'2024-02-11' }),
            make({ type:'expense', amount:10,  date:'2024-03-01' }),
        ];

        const m = metricsInRange(tx, start, end);
        expect(m.income).toBe(100);
        expect(m.expense).toBe(40);
        expect(m.balance).toBe(60);
        expect(Math.round(m.savingsRate)).toBe(60);
    });

    it('cashflowSeries сортирует по дате и накапливает баланс', () => {
        const start = new Date('2024-01-01');
        const end   = new Date('2024-01-31');
        const tx = [
            make({ type:'income', amount:50, date:'2024-01-15' }),
            make({ type:'expense', amount:20, date:'2024-01-01' }),
            make({ type:'expense', amount:10, date:'2024-01-20' }),
        ];
        const series = cashflowSeries(tx, start, end);
        expect(series).toHaveLength(3);
        expect(series[0].balance).toBe(-20);
        expect(series[1].balance).toBe(30);
        expect(series[2].balance).toBe(20);
    });

    it('cashflowSeries пустой список - пустой ряд', () => {
        expect(cashflowSeries([], new Date('2024-01-01'), new Date('2024-01-31'))).toEqual([]);
    });
});
