import {
    parseISO,
    isSameMonth,
    isWithinInterval,
    compareAsc,
    startOfDay,
    endOfDay
} from 'date-fns';

function toDate(d) {
    if (d instanceof Date) return d;
    if (typeof d === 'string') return parseISO(d);
    return new Date(d);
}

export function calculateBalance(transactions = []) {
    const income = transactions
        .filter((t) => t.type === 'income')
        .reduce((s, t) => s + Number(t.amount || 0), 0);

    const expense = transactions
        .filter((t) => t.type === 'expense')
        .reduce((s, t) => s + Number(t.amount || 0), 0);

    return income - expense;
}

export function filterByRange(transactions = [], start, end) {
    if (!start || !end) {
        return [...transactions].sort((a, b) =>
            compareAsc(toDate(a.date), toDate(b.date))
        );
    }

    const startD = startOfDay(toDate(start));
    const endD = endOfDay(toDate(end));

    const filtered = transactions.filter((t) => {
        const d = toDate(t.date);
        return isWithinInterval(d, { start: startD, end: endD });
    });

    return filtered.sort((a, b) => compareAsc(toDate(a.date), toDate(b.date)));
}

export function groupExpensesByCategory(transactions = [], range) {
    const now = new Date();

    const inRange = (d) => {
        if (range?.start && range?.end) {
            const startD = startOfDay(toDate(range.start));
            const endD = endOfDay(toDate(range.end));
            return isWithinInterval(d, { start: startD, end: endD });
        }
        return isSameMonth(d, now);
    };

    const map = new Map();
    for (const t of transactions) {
        if (t.type !== 'expense') continue;
        const d = toDate(t.date);
        if (!inRange(d)) continue;
        const key = t.category || 'Другое';
        map.set(key, (map.get(key) || 0) + Number(t.amount || 0));
    }

    return Array.from(map, ([category, amount]) => ({ category, amount }));
}

export function metricsInRange(transactions = [], start, end) {
    const list = filterByRange(transactions, start, end);
    const income = list
        .filter((t) => t.type === 'income')
        .reduce((s, t) => s + Number(t.amount || 0), 0);
    const expense = list
        .filter((t) => t.type === 'expense')
        .reduce((s, t) => s + Number(t.amount || 0), 0);
    const balance = income - expense;
    const savingsRate = income > 0 ? (balance / income) * 100 : 0;
    return { income, expense, balance, savingsRate };
}

export function cashflowSeries(transactions = [], start, end) {
    const list = filterByRange(transactions, start, end);
    let balance = 0;
    return list.map((t) => {
        const delta = t.type === 'income'
            ? Number(t.amount || 0)
            : -Number(t.amount || 0);
        balance += delta;
        return {
            date: toDate(t.date),
            balance: Math.round(balance * 100) / 100 
        };
    });
}