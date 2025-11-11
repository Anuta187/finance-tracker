import { format, parseISO } from "date-fns";

export default function TransactionList({ transactions, onRemove }) {
  if (transactions.length === 0) {
    return <p className="text-slate-500">Записей пока нет — добавь первую транзакцию выше.</p>;
  }
  return (
    <ul className="divide-y divide-slate-100 bg-white rounded-2xl shadow">
      {transactions.map((t) => (
        <li key={t.id} className="flex items-center justify-between p-4">
          <div>
            <div className="font-medium">
              {t.category}
              <span className="badge ml-2">
                {format(parseISO(t.date), "dd.MM.yyyy")}
              </span>
            </div>

            {t.note && <div className="text-sm text-slate-500 mt-0.5">{t.note}</div>}
          </div>

          <div className={`text-lg font-semibold ${t.type === "income" ? "text-emerald-600" : "text-rose-600"}`}>
            {t.type === "income" ? "+" : "-"}
            {t.amount.toLocaleString()} ₽
            <button
              onClick={() => onRemove(t.id)}
              className="ml-4 text-slate-400 hover:text-rose-600"
              title="Удалить"
            >
              ✕
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
