import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { useStore } from '../context/StoreContext';
import { formatCurrency, formatDate } from '../lib/format';

interface DraftItem {
  productId: string;
  quantity: number;
}

export function Sales() {
  const { products, customers, sales, addSale } = useStore();
  const [customerId, setCustomerId] = useState(customers[0]?.id ?? '');
  const [lines, setLines] = useState<DraftItem[]>([{ productId: products[0]?.id ?? '', quantity: 1 }]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const saleRows = useMemo(() => [...sales].sort((a, b) => b.date.localeCompare(a.date)), [sales]);

  const total = lines.reduce((sum, line) => {
    const p = products.find((x) => x.id === line.productId);
    return sum + (p ? p.price * (Number(line.quantity) || 0) : 0);
  }, 0);

  const updateLine = (index: number, patch: Partial<DraftItem>) => {
    setLines((prev) => prev.map((l, i) => (i === index ? { ...l, ...patch } : l)));
  };

  const addLine = () => {
    setLines((prev) => [...prev, { productId: products[0]?.id ?? '', quantity: 1 }]);
  };

  const removeLine = (index: number) => {
    setLines((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    const payload = {
      customerId,
      items: lines.map((l) => ({ productId: l.productId, quantity: Number(l.quantity) })),
    };
    const result = addSale(payload);
    if (!result.ok) {
      setError(result.error ?? 'Impossible d’enregistrer la vente.');
      return;
    }
    setSuccess('Vente enregistrée avec succès. Le stock a été mis à jour.');
    setLines([{ productId: products[0]?.id ?? '', quantity: 1 }]);
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-6 xl:grid-cols-5">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">
          <h2 className="text-base font-semibold text-slate-900">Enregistrer une vente</h2>
          <p className="mb-4 text-sm text-slate-500">Sélectionnez un client et les produits vendus.</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block text-sm">
              <span className="mb-1.5 block font-medium text-slate-700">Client</span>
              <select
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500"
              >
                <option value="">-- Choisir un client --</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </label>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-700">Produits</span>
                <button type="button" onClick={addLine} className="text-sm font-medium text-blue-600 hover:text-blue-700">
                  + Ajouter une ligne
                </button>
              </div>

              {lines.map((line, index) => {
                const product = products.find((p) => p.id === line.productId);
                return (
                  <div key={index} className="rounded-lg border border-slate-200 p-3">
                    <div className="grid gap-2 sm:grid-cols-[1fr_100px_auto] sm:items-end">
                      <label className="block text-sm">
                        <span className="mb-1 block text-xs text-slate-500">Produit</span>
                        <select
                          value={line.productId}
                          onChange={(e) => updateLine(index, { productId: e.target.value })}
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                        >
                          <option value="">-- Choisir --</option>
                          {products.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name} ({p.stock} en stock)
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="block text-sm">
                        <span className="mb-1 block text-xs text-slate-500">Qté</span>
                        <input
                          type="number"
                          min="1"
                          value={line.quantity}
                          onChange={(e) => updateLine(index, { quantity: Number(e.target.value) })}
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => removeLine(index)}
                        disabled={lines.length === 1}
                        className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-500 hover:bg-slate-50 disabled:opacity-40"
                      >
                        Retirer
                      </button>
                    </div>
                    {product && (
                      <p className="mt-2 text-xs text-slate-500">
                        Prix: {formatCurrency(product.price)} · Stock disponible: {product.stock}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between rounded-lg bg-slate-50 px-4 py-3">
              <span className="text-sm font-medium text-slate-700">Total</span>
              <span className="text-lg font-bold text-slate-900">{formatCurrency(total)}</span>
            </div>

            {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
            {success && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{success}</p>}

            <button
              type="submit"
              className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Valider la vente
            </button>
          </form>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-3">
          <h2 className="text-base font-semibold text-slate-900">Historique des ventes</h2>
          <p className="mb-4 text-sm text-slate-500">Liste des ventes enregistrées.</p>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="px-3 py-2 font-medium">Date</th>
                  <th className="px-3 py-2 font-medium">Client</th>
                  <th className="px-3 py-2 font-medium">Détail</th>
                  <th className="px-3 py-2 font-medium">Total</th>
                  <th className="px-3 py-2 font-medium">Bénéfice</th>
                </tr>
              </thead>
              <tbody>
                {saleRows.map((s) => (
                  <tr key={s.id} className="border-b border-slate-100 align-top last:border-0">
                    <td className="px-3 py-3 whitespace-nowrap text-slate-600">{formatDate(s.date)}</td>
                    <td className="px-3 py-3 font-medium text-slate-800">{s.customerName}</td>
                    <td className="px-3 py-3 text-slate-600">
                      <ul className="space-y-1">
                        {s.items.map((it, i) => (
                          <li key={i}>
                            {it.productName} <span className="text-slate-400">x{it.quantity}</span>
                          </li>
                        ))}
                      </ul>
                    </td>
                    <td className="px-3 py-3 font-semibold text-slate-900">{formatCurrency(s.total)}</td>
                    <td className="px-3 py-3 text-emerald-600">{formatCurrency(s.profit)}</td>
                  </tr>
                ))}
                {saleRows.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-3 py-10 text-center text-slate-500">Aucune vente enregistrée.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
