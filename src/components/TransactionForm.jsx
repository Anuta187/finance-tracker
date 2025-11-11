import { useState } from "react";
import { CATEGORIES } from "../data/categories";

export default function TransactionForm({ onAdd }) {
  const [type, setType] = useState("expense");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0,10));
  const [note, setNote] = useState("");
  const categories = type === "income" ? CATEGORIES.income : CATEGORIES.expense;

  const [category, setCategory] = useState("Другое");

  const submit = (e) => {
    e.preventDefault();
    const val = Number(amount);
    if (!val || val <= 0) return;
    onAdd({ type, amount: val, category, date: new Date(date).toISOString(), note });
    setAmount(""); setNote("");
  };

  return (
    <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-6 gap-3 items-end">
      <div>
        <label className="text-sm text-slate-600">Тип</label>
        <select className="input" value={type} onChange={e=>{ setType(e.target.value); setCategory("Другое"); }}>
          <option value="expense">Расход</option>
          <option value="income">Доход</option>
        </select>
      </div>

      <div>
        <label className="text-sm text-slate-600">Категория</label>
        <select className="input" value={category} onChange={e=>setCategory(e.target.value)}>
          {categories.map((c)=> <option key={c} value={c === 'Other' ? 'Другое' : c}>{c === 'Other' ? 'Другое' : c}</option>)}
        </select>
      </div>

      <div>
        <label className="text-sm text-slate-600">Сумма</label>
        <input className="input" type="number" min="0" step="0.01" value={amount} onChange={e=>setAmount(e.target.value)} />
      </div>

      <div>
        <label className="text-sm text-slate-600">Дата</label>
        <input className="input" type="date" value={date} onChange={e=>setDate(e.target.value)} />
      </div>

      <div className="md:col-span-2">
        <label className="text-sm text-slate-600">Заметка</label>
        <input className="input" placeholder="Необязательно" value={note} onChange={e=>setNote(e.target.value)} />
      </div>

      <button className="btn md:col-span-1" type="submit">Добавить</button>
    </form>
  );
}
