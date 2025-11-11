import { Pie } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import { groupExpensesByCategory } from "../../utils/calculations";

ChartJS.register(ArcElement, Tooltip, Legend);

export default function ExpenseChart({ transactions }) {
  const items = groupExpensesByCategory(transactions);
  const hasData = items.some(x => x.amount > 0);

  const data = {
    labels: items.map(x => x.category),
    datasets: [
      {
        label: "Расходы",
        data: items.map(x => x.amount),
      },
    ],
  };

  return (
    <div className="metric-card">
      <h3 className="text-sm text-slate-500 mb-2">Структура расходов (диапазон)</h3>
      {hasData ? <Pie data={data} /> : <p className="text-slate-500">Нет данных</p>}
    </div>
  );
}

