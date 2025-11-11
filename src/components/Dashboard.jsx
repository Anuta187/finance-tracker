import { metricsInRange } from "../utils/calculations";

export default function Dashboard({ transactions }) {
    const { balance = 0, income = 0, expense = 0, savingsRate = 0 } =
        metricsInRange(transactions);

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:col-span-3">
            <div className="metric-card">
                <h3 className="text-sm text-slate-500">Баланс</h3>
                <p className={`metric-value ${balance >= 0 ? "metric-positive" : "metric-negative"}`}>
                    {balance.toLocaleString()} ₽
                </p>
            </div>

            <div className="metric-card">
                <h3 className="text-sm text-slate-500">Доход</h3>
                <p className="metric-value">{income.toLocaleString()} ₽</p>
            </div>

            <div className="metric-card">
                <h3 className="text-sm text-slate-500">Расход</h3>
                <p className="metric-value">{expense.toLocaleString()} ₽</p>
            </div>

            <div className="metric-card md:col-span-1">
                <h3 className="text-sm text-slate-500">Норма сбережений</h3>
                <p className="metric-value">{Number(savingsRate).toFixed(0)}%</p>
            </div>
        </div>
    );
}
