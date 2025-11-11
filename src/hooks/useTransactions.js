import { useEffect, useMemo, useState } from "react";
import { api } from "../api";

const LS_KEY = "ft:transactions:v1";

export function useTransactions(token) {
  const [transactions, setTransactions] = useState(() => {
    if (token) return [];
    try {
      const raw = localStorage.getItem(LS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch { return []; }
  });
  const serverMode = !!token;

  useEffect(() => {
    if (!serverMode) localStorage.setItem(LS_KEY, JSON.stringify(transactions));
  }, [transactions, serverMode]);

  useEffect(() => {
    if (!serverMode) return;
    api("/transactions", { token })
      .then((list) => setTransactions(list))
      .catch((e) => console.error(e));
  }, [serverMode, token]);

  const addTransaction = async (t) => {
    if (serverMode) {
      const created = await api("/transactions", { method: "POST", body: t, token });
      setTransactions((prev) => [created, ...prev]);
    } else {
      const local = { id: crypto.randomUUID(), created_at: new Date().toISOString(), ...t };
      setTransactions((prev) => [local, ...prev]);
    }
  };

  const removeTransaction = async (id) => {
    if (serverMode) {
      await api(`/transactions/${id}`, { method: "DELETE", token });
    }
    setTransactions((prev) => prev.filter((x) => x.id !== id));
  };

  const clearAll = () => {
    if (serverMode) {
      setTransactions([]);
    } else {
      setTransactions([]);
      localStorage.removeItem(LS_KEY);
    }
  };

  const summary = useMemo(() => {
    const income = transactions.filter(t => t.type === "income").reduce((s,t)=>s+t.amount,0);
    const expense = transactions.filter(t => t.type === "expense").reduce((s,t)=>s+t.amount,0);
    return { income, expense, balance: income - expense };
  }, [transactions]);

  return { transactions, addTransaction, removeTransaction, clearAll, summary };
}
