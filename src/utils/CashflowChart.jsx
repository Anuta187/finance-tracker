import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
} from "chart.js";
import { cashflowSeries } from "../../utils/calculations";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend);

export default function CashflowChart({ transactions }) {
  const { labels, values } = cashflowSeries(transactions);
  const hasData = labels.length > 1;

  const data = {
    labels,
    datasets: [
      {
        label: "Баланс, ₽",
        data: values,
        tension: 0.2,
        fill: true,
      },
    ],
  };

  return (
    <div className="metric-card">
      <h3 className="text-sm text-slate-500 mb-2">Динамика баланса</h3>
      {hasData ? <Line data={data} /> : <p className="text-slate-500">Добавь ещё операций</p>}
    </div>
  );
}

