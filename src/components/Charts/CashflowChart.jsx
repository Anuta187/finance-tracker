import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { cashflowSeries } from "../../utils/calculations";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler);

export default function CashflowChart({ transactions }) {
  const { labels, data } = cashflowSeries(transactions);

  const chartData = {
    labels,
    datasets: [
      {
        label: "Баланс, ₽",
        data,
        borderColor: "#6366F1",
        backgroundColor: "rgba(99, 102, 241, 0.2)",
        borderWidth: 2,
        pointRadius: 3,
        pointHoverRadius: 5,
        tension: 0.28,
        fill: true,
      },
    ],
  };

  const hasData = labels.length > 1;

  return (
    <div className="metric-card">
      <h3 className="text-sm text-slate-500 mb-2">Динамика баланса</h3>
      {hasData ? <Line data={chartData} /> : <p className="text-slate-500">Добавь ещё операций</p>}
    </div>
  );
}
