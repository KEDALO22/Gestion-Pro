import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { useStore } from '../context/StoreContext';
import { formatCurrency } from '../lib/format';
import type { Category, Product } from '../types';

const categories: Category[] = ['Alimentation', 'Boissons', 'Hygiène', 'Maison', 'Autre'];

const emptyForm = {
  name: '',
  category: 'Alimentation' as Category,
  price: '',
  cost: '',
  stock: '',
  minStock: '',
};

export function Products() {
  const { products, addProduct, updateProduct, deleteProduct } = useStore();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | Category>('all');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
      const matchCat = filter === 'all' || p.category === filter;
      return matchSearch && matchCat;
    });
  }, [products, search, filter]);

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setError('');
    setShowForm(true);
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    setForm({
      name: p.name,
      category: p.category,
      price: String(p.price),
      cost: String(p.cost),
      stock: String(p.stock),
      minStock: String(p.minStock),
    });
    setError('');
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditing(null);
    setError('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const price = Number(form.price);
    const cost = Number(form.cost);
    const stock = Number(form.stock);
    const minStock = Number(form.minStock);
    if (!form.name.trim()) return setError('Le nom du produit est obligatoire.');
    if ([price, cost, stock, minStock].some((n) => Number.isNaN(n) || n < 0)) {
      return setError('Les valeurs numériques doivent être valides et positives.');
    }
    if (price < cost) return setError('Le prix de vente doit être supérieur ou égal au prix d’achat.');

    const payload = { name: form.name.trim(), category: form.category, price, cost, stock, minStock };
    if (editing) updateProduct(editing.id, payload);
    else addProduct(payload);
    closeForm();
  };

  const onDelete = (p: Product) => {
    if (window.confirm(`Supprimer le produit « ${p.name} » ?`)) deleteProduct(p.id);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-slate-500">Gérez votre catalogue et surveillez les niveaux de stock.</p>
        </div>
        <button
          onClick={openAdd}
          className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          + Ajouter un produit
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-col gap-3 md:flex-row">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher un produit..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 md:max-w-xs"
          />
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as 'all' | Category)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
          >
            <option value="all">Toutes les catégories</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <div className="ml-auto text-sm text-slate-500">{filtered.length} produit(s)</div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-slate-500">
              <tr>
                <th className="px-3 py-2 font-medium">Produit</th>
                <th className="px-3 py-2 font-medium">Catégorie</th>
                <th className="px-3 py-2 font-medium">Prix vente</th>
                <th className="px-3 py-2 font-medium">Prix achat</th>
                <th className="px-3 py-2 font-medium">Stock</th>
                <th className="px-3 py-2 font-medium">Statut</th>
                <th className="px-3 py-2 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => {
                const low = p.stock <= p.minStock;
                return (
                  <tr key={p.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/60">
                    <td className="px-3 py-3 font-medium text-slate-800">{p.name}</td>
                    <td className="px-3 py-3 text-slate-600">{p.category}</td>
                    <td className="px-3 py-3 text-slate-700">{formatCurrency(p.price)}</td>
                    <td className="px-3 py-3 text-slate-600">{formatCurrency(p.cost)}</td>
                    <td className="px-3 py-3 text-slate-700">{p.stock}</td>
                    <td className="px-3 py-3">
                      <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${low ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>
                        {low ? 'Stock faible' : 'En stock'}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex justify-end gap-2">
                        <button onClick={() => openEdit(p)} className="rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
                          Modifier
                        </button>
                        <button onClick={() => onDelete(p)} className="rounded-md border border-rose-200 px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50">
                          Supprimer
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-3 py-10 text-center text-slate-500">
                    Aucun produit trouvé.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-20 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-start justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">{editing ? 'Modifier le produit' : 'Nouveau produit'}</h2>
                <p className="text-sm text-slate-500">Renseignez les informations du produit.</p>
              </div>
              <button onClick={closeForm} className="rounded-md px-2 py-1 text-slate-500 hover:bg-slate-100">✕</button>
            </div>

            <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm sm:col-span-2">
                <span className="mb-1.5 block font-medium text-slate-700">Nom du produit</span>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20" />
              </label>
              <label className="block text-sm">
                <span className="mb-1.5 block font-medium text-slate-700">Catégorie</span>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as Category })} className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500">
                  {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </label>
              <label className="block text-sm">
                <span className="mb-1.5 block font-medium text-slate-700">Stock initial</span>
                <input type="number" min="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500" />
              </label>
              <label className="block text-sm">
                <span className="mb-1.5 block font-medium text-slate-700">Prix d'achat (FCFA)</span>
                <input type="number" min="0" value={form.cost} onChange={(e) => setForm({ ...form, cost: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500" />
              </label>
              <label className="block text-sm">
                <span className="mb-1.5 block font-medium text-slate-700">Prix de vente (FCFA)</span>
                <input type="number" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500" />
              </label>
              <label className="block text-sm sm:col-span-2">
                <span className="mb-1.5 block font-medium text-slate-700">Seuil d'alerte stock</span>
                <input type="number" min="0" value={form.minStock} onChange={(e) => setForm({ ...form, minStock: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500" />
              </label>

              {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 sm:col-span-2">{error}</p>}

              <div className="flex justify-end gap-3 sm:col-span-2">
                <button type="button" onClick={closeForm} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
                  Annuler
                </button>
                <button type="submit" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">
                  {editing ? 'Enregistrer' : 'Ajouter le produit'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
