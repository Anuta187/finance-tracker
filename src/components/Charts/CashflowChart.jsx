import { Line } from "react-chartjs-2";
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend } from "chart.js";
import { cashflowSeries } from "../../utils/calculations";
import { format } from "date-fns";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend);

export default function CashflowChart({ transactions, from, to }) {
    const series = cashflowSeries(transactions, from, to) || [];
    const labels = series.map(p => format(p.date, 'dd.MM'));
    const data = series.map(p => p.balance);

    const hasData = series.length > 0;
    const chartData = { labels, datasets:[{ label:'Баланс, ₽', data }] };

    return (
        <div className="metric-card">
            <h3 className="text-sm text-slate-500 mb-2">Динамика</h3>
            {hasData ? <Line data={chartData}/> : <p className="text-slate-500">Нет данных</p>}
        </div>
    );
}
