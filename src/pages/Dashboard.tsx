import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { StatCard } from '../components/ui/StatCard';
import { useStore } from '../context/StoreContext';
import { formatCurrency, formatDate } from '../lib/format';

export function Dashboard() {
  const { products, sales, customers, expenses } = useStore();

  const revenue = sales.reduce((sum, s) => sum + s.total, 0);
  const profit = sales.reduce((sum, s) => sum + s.profit, 0);
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const netProfit = profit - totalExpenses;
  const lowStock = products.filter((p) => p.stock <= p.minStock);

  // Aggregate sales by date for the chart
  const salesByDate = sales.reduce<Record<string, number>>((acc, s) => {
    acc[s.date] = (acc[s.date] || 0) + s.total;
    return acc;
  }, {});
  const chartData = Object.entries(salesByDate)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, total]) => ({ date: formatDate(date), total }));

  const recentSales = [...sales].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Chiffre d'affaires"
          value={formatCurrency(revenue)}
          subtitle={`${sales.length} vente(s) enregistrée(s)`}
          tone="blue"
          icon={<MoneyIcon />}
        />
        <StatCard
          title="Bénéfice net"
          value={formatCurrency(netProfit)}
          subtitle={`Bénéfice brut: ${formatCurrency(profit)}`}
          tone="green"
          icon={<TrendIcon />}
        />
        <StatCard
          title="Produits en stock"
          value={String(products.length)}
          subtitle={`${lowStock.length} en alerte de rupture`}
          tone="amber"
          icon={<BoxIcon />}
        />
        <StatCard
          title="Clients"
          value={String(customers.length)}
          subtitle={`Dépenses: ${formatCurrency(totalExpenses)}`}
          tone="rose"
          icon={<UsersIcon />}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Ventes par jour</h2>
              <p className="text-sm text-slate-500">Évolution du chiffre d'affaires</p>
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                <Bar dataKey="total" name="CA" fill="#2563eb" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">Alertes stock</h2>
          <p className="mb-4 text-sm text-slate-500">Produits à réapprovisionner</p>
          <div className="space-y-3">
            {lowStock.length === 0 && (
              <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                Aucun produit en rupture.
              </p>
            )}
            {lowStock.map((p) => (
              <div key={p.id} className="flex items-center justify-between rounded-lg border border-amber-100 bg-amber-50 px-3 py-2">
                <div>
                  <p className="text-sm font-medium text-slate-800">{p.name}</p>
                  <p className="text-xs text-slate-500">Seuil: {p.minStock}</p>
                </div>
                <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-700">
                  {p.stock} en stock
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-base font-semibold text-slate-900">Ventes récentes</h2>
        <p className="mb-4 text-sm text-slate-500">Les dernières transactions enregistrées</p>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-slate-500">
              <tr>
                <th className="px-3 py-2 font-medium">Date</th>
                <th className="px-3 py-2 font-medium">Client</th>
                <th className="px-3 py-2 font-medium">Articles</th>
                <th className="px-3 py-2 font-medium">Total</th>
                <th className="px-3 py-2 font-medium">Bénéfice</th>
              </tr>
            </thead>
            <tbody>
              {recentSales.map((s) => (
                <tr key={s.id} className="border-b border-slate-100 last:border-0">
                  <td className="px-3 py-3 text-slate-600">{formatDate(s.date)}</td>
                  <td className="px-3 py-3 font-medium text-slate-800">{s.customerName}</td>
                  <td className="px-3 py-3 text-slate-600">{s.items.length}</td>
                  <td className="px-3 py-3 font-medium text-slate-900">{formatCurrency(s.total)}</td>
                  <td className="px-3 py-3 text-emerald-600">{formatCurrency(s.profit)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function MoneyIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M3 7h18v10H3V7Z" />
      <circle cx="12" cy="12" r="2.5" />
    </svg>
  );
}
function TrendIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="m4 14 4-4 4 4 7-8" />
      <path d="M14 6h5v5" />
    </svg>
  );
}
function BoxIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M21 7.5 12 2 3 7.5 12 13l9-5.5Z" />
      <path d="M3 7.5V16.5L12 22l9-5.5V7.5" />
    </svg>
  );
}
function UsersIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M16 21v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1" />
      <circle cx="9" cy="7" r="3.5" />
    </svg>
  );
}
