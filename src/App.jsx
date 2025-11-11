import "./index.css";
import { useMemo, useState } from "react";
import { startOfMonth, endOfMonth, subDays } from "date-fns";

import TransactionForm from "./components/TransactionForm";
import TransactionList from "./components/TransactionList";
import Dashboard from "./components/Dashboard";
import ExpenseChart from "./components/Charts/ExpenseChart";
import CashflowChart from "./components/Charts/CashflowChart";
import AuthPanel from "./components/AuthPanel";

import { useAuth } from "./hooks/useAuth";
import { useTransactions } from "./hooks/useTransactions";
import { filterByRange } from "./utils/calculations";

export default function App() {
  const { token, user, checking, login, register, logout } = useAuth();

  const [from, setFrom] = useState(() => startOfMonth(new Date()));
  const [to, setTo] = useState(() => endOfMonth(new Date()));

  const { transactions, addTransaction, removeTransaction, clearAll } = useTransactions(token);

  const filteredTransactions = useMemo(
    () => filterByRange(transactions, from, to),
    [transactions, from, to]
  );

  if (checking) {
    return (
      <div className="min-h-screen grid place-items-center text-slate-500">
        Проверяем сессию…
      </div>
    );
  }

  if (!user) {
    return <AuthPanel onLogin={login} onRegister={register} />;
  }

  const setThisMonth = () => {
    setFrom(startOfMonth(new Date()));
    setTo(endOfMonth(new Date()));
  };
  const setLast30 = () => {
    setFrom(subDays(new Date(), 29));
    setTo(new Date());
  };
  const setAllTime = () => {
    // если хочешь «всё время» — просто обнуляй фильтр
    setFrom(new Date(2000, 0, 1));
    setTo(new Date(2100, 0, 1));
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        <header className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-semibold">Финансовый трекер</h1>
            <div className="flex items-center gap-3 text-sm">
              <span className="text-slate-500">{user.email}</span>
              <button className="text-slate-500 hover:text-rose-600" onClick={clearAll}>
                Очистить всё
              </button>
              <button className="btn" onClick={logout}>Выйти</button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-6 gap-3 items-end">
            <div className="md:col-span-1">
              <label className="text-sm text-slate-600 block mb-1">С</label>
              <input
                type="date"
                className="input"
                value={formatDateInput(from)}
                onChange={e => setFrom(new Date(e.target.value))}
              />
            </div>
            <div className="md:col-span-1">
              <label className="text-sm text-slate-600 block mb-1">По</label>
              <input
                type="date"
                className="input"
                value={formatDateInput(to)}
                onChange={e => setTo(new Date(e.target.value))}
              />
            </div>

            <div className="md:col-span-4 flex gap-2">
              <button className="badge" onClick={setThisMonth}>Этот месяц</button>
              <button className="badge" onClick={setLast30}>Последние 30 дней</button>
              <button className="badge" onClick={setAllTime}>Всё время</button>
            </div>
          </div>
        </header>

        <TransactionForm onAdd={addTransaction} />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Dashboard transactions={filteredTransactions} />
          <ExpenseChart transactions={filteredTransactions} />
          <CashflowChart transactions={filteredTransactions} />
        </div>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold">Транзакции</h2>
          <TransactionList transactions={filteredTransactions} onRemove={removeTransaction} />
        </section>
      </div>
    </div>
  );
}

function formatDateInput(d) {
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}
