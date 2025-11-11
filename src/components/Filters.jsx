import { useState, useEffect } from "react";
import { monthRangeOf } from "../utils/calculations";

const presets = [
  { key: "this-month", label: "Этот месяц", get: () => monthRangeOf(new Date()) },
  { key: "last-30", label: "Последние 30 дней", get: () => {
      const to = new Date();
      const from = new Date(); from.setDate(from.getDate() - 30);
      return { from: from.toISOString().slice(0,10), to: to.toISOString().slice(0,10) };
    }},
  { key: "all", label: "Всё время", get: () => ({ from: "", to: "" }) },
];

export default function Filters({ value, onChange }) {
  const [from, setFrom] = useState(value?.from || "");
  const [to, setTo] = useState(value?.to || "");

  useEffect(() => { onChange?.({ from, to }); }, [from, to]);

  const applyPreset = (key) => {
    const r = presets.find(p => p.key === key)?.get();
    if (!r) return;
    setFrom(r.from || "");
    setTo(r.to || "");
  };

  return (
    <div className="flex flex-wrap items-end gap-3">
      <div>
        <label className="text-sm text-slate-600">С</label>
        <input className="input" type="date" value={from} onChange={e=>setFrom(e.target.value)} />
      </div>
      <div>
        <label className="text-sm text-slate-600">По</label>
        <input className="input" type="date" value={to} onChange={e=>setTo(e.target.value)} />
      </div>
      <div className="flex items-center gap-2">
        {presets.map(p => (
          <button key={p.key} type="button" className="badge hover:bg-slate-200" onClick={()=>applyPreset(p.key)}>
            {p.label}
          </button>
        ))}
      </div>
    </div>
  );
}

