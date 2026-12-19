import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useStore } from '../context/StoreContext';
import { formatCurrency, formatDate, todayISO } from '../lib/format';

const COLORS = ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

export function Reports() {
  const { sales, products, expenses, addExpense, deleteExpense } = useStore();
  const [label, setLabel] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Autre');
  const [date, setDate] = useState(todayISO());
  const [error, setError] = useState('');

  const revenue = sales.reduce((s, x) => s + x.total, 0);
  const grossProfit = sales.reduce((s, x) => s + x.profit, 0);
  const totalExpenses = expenses.reduce((s, x) => s + x.amount, 0);
  const net = grossProfit - totalExpenses;

  const salesByDate = useMemo(() => {
    const map: Record<string, { date: string; ca: number; benefice: number }> = {};
    for (const s of sales) {
      if (!map[s.date]) map[s.date] = { date: s.date, ca: 0, benefice: 0 };
      map[s.date].ca += s.total;
      map[s.date].benefice += s.profit;
    }
    return Object.values(map)
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((d) => ({ ...d, label: formatDate(d.date) }));
  }, [sales]);

  const byCategory = useMemo(() => {
    const map: Record<string, number> = {};
    for (const s of sales) {
      for (const it of s.items) {
        const p = products.find((pp) => pp.id === it.productId);
        const cat = p?.category ?? 'Autre';
        map[cat] = (map[cat] || 0) + it.quantity * it.unitPrice;
      }
    }
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [sales, products]);

  const topProducts = useMemo(() => {
    const map: Record<string, { name: string; qty: number; total: number }> = {};
    for (const s of sales) {
      for (const it of s.items) {
        if (!map[it.productId]) map[it.productId] = { name: it.productName, qty: 0, total: 0 };
        map[it.productId].qty += it.quantity;
        map[it.productId].total += it.quantity * it.unitPrice;
      }
    }
    return Object.values(map).sort((a, b) => b.total - a.total).slice(0, 5);
  }, [sales]);

  const onAddExpense = (e: FormEvent) => {
    e.preventDefault();
    const value = Number(amount);
    if (!label.trim()) return setError('Le libellé est obligatoire.');
    if (Number.isNaN(value) || value <= 0) return setError('Le montant doit être supérieur à 0.');
    addExpense({ label: label.trim(), amount: value, category, date });
    setLabel('');
    setAmount('');
    setError('');
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard label="Chiffre d'affaires" value={formatCurrency(revenue)} color="text-blue-600" />
        <SummaryCard label="Bénéfice brut" value={formatCurrency(grossProfit)} color="text-emerald-600" />
        <SummaryCard label="Dépenses" value={formatCurrency(totalExpenses)} color="text-rose-600" />
        <SummaryCard label="Bénéfice net" value={formatCurrency(net)} color={net >= 0 ? 'text-emerald-700' : 'text-rose-700'} />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">
          <h2 className="text-base font-semibold text-slate-900">Chiffre d'affaires & bénéfice</h2>
          <p className="mb-4 text-sm text-slate-500">Comparaison par jour</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={salesByDate}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                <Legend />
                <Bar dataKey="ca" name="Chiffre d'affaires" fill="#2563eb" radius={[5, 5, 0, 0]} />
                <Bar dataKey="benefice" name="Bénéfice" fill="#10b981" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">Ventes par catégorie</h2>
          <p className="mb-4 text-sm text-slate-500">Répartition du chiffre d'affaires</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={byCategory} dataKey="value" nameKey="name" outerRadius={95} label>
                  {byCategory.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => formatCurrency(Number(value))} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">Produits les plus vendus</h2>
          <p className="mb-4 text-sm text-slate-500">Top 5 par chiffre d'affaires</p>
          <div className="space-y-3">
            {topProducts.map((p, i) => (
              <div key={p.name} className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600">
                  {i + 1}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-800">{p.name}</p>
                  <p className="text-xs text-slate-500">{p.qty} unité(s) vendue(s)</p>
                </div>
                <span className="text-sm font-semibold text-slate-900">{formatCurrency(p.total)}</span>
              </div>
            ))}
            {topProducts.length === 0 && <p className="text-sm text-slate-500">Aucune donnée.</p>}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">Dépenses</h2>
          <p className="mb-4 text-sm text-slate-500">Enregistrez les charges du commerce.</p>

          <form onSubmit={onAddExpense} className="mb-4 grid gap-3 sm:grid-cols-2">
            <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Libellé (ex: Loyer)" className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 sm:col-span-2" />
            <input type="number" min="0" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Montant" className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500" />
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500" />
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500">
              <option>Loyer</option>
              <option>Factures</option>
              <option>Transport</option>
              <option>Salaires</option>
              <option>Autre</option>
            </select>
            <button type="submit" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">Ajouter la dépense</button>
            {error && <p className="text-sm text-red-600 sm:col-span-2">{error}</p>}
          </form>

          <div className="max-h-56 space-y-2 overflow-auto">
            {expenses.map((ex) => (
              <div key={ex.id} className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2 text-sm">
                <div>
                  <p className="font-medium text-slate-800">{ex.label}</p>
                  <p className="text-xs text-slate-500">{formatDate(ex.date)} · {ex.category}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-rose-600">-{formatCurrency(ex.amount)}</span>
                  <button onClick={() => deleteExpense(ex.id)} className="text-xs text-slate-400 hover:text-rose-600">Suppr.</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function SummaryCard({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className={`mt-2 text-2xl font-bold ${color}`}>{value}</p>
    </div>
  );
}
