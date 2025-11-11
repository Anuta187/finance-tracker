import { Pie } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import { groupExpensesByCategory } from "../../utils/calculations";

ChartJS.register(ArcElement, Tooltip, Legend);

export default function ExpenseChart({ transactions, start, end }) {
    const items = groupExpensesByCategory(
        transactions,
        start && end ? { start, end } : undefined
    );

    const colors = [
        "#6366F1", // indigo
        "#10B981", // emerald
        "#F59E0B", // amber
        "#3B82F6", // blue
        "#EF4444", // red
        "#8B5CF6", // violet
        "#14B8A6", // teal
        "#84CC16", // lime
        "#F472B6", // pink
        "#FB923C", // orange
    ];

    const data = {
        labels: items.map((x) => x.category),
        datasets: [
            {
                label: "Расходы",
                data: items.map((x) => x.amount),
                backgroundColor: colors.slice(0, items.length),
                borderWidth: 1,
            },
        ],
    };

    const hasData = items.some((x) => x.amount > 0);

    return (
        <div className="metric-card">
            <h3 className="text-sm text-slate-500 mb-2">
                Структура расходов {start && end ? "(диапазон)" : "(месяц)"}
            </h3>
            {hasData ? <Pie data={data} /> : <p className="text-slate-500">Нет данных</p>}
        </div>
    );
}
