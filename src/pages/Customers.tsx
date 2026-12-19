import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { useStore } from '../context/StoreContext';
import { formatCurrency, formatDate } from '../lib/format';
import type { Customer } from '../types';

const empty = { name: '', phone: '', email: '', address: '' };

export function Customers() {
  const { customers, sales, addCustomer, updateCustomer, deleteCustomer } = useStore();
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [form, setForm] = useState(empty);
  const [selectedId, setSelectedId] = useState<string | null>(customers[0]?.id ?? null);
  const [error, setError] = useState('');

  const filtered = useMemo(
    () => customers.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()) || c.phone.includes(search)),
    [customers, search],
  );

  const selected = customers.find((c) => c.id === selectedId) ?? null;
  const history = sales.filter((s) => s.customerId === selected?.id);
  const totalSpent = history.reduce((sum, s) => sum + s.total, 0);

  const openAdd = () => { setEditing(null); setForm(empty); setError(''); setShowForm(true); };
  const openEdit = (c: Customer) => {
    setEditing(c);
    setForm({ name: c.name, phone: c.phone, email: c.email, address: c.address });
    setError('');
    setShowForm(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return setError('Le nom du client est obligatoire.');
    if (!form.phone.trim()) return setError('Le téléphone est obligatoire.');
    if (editing) updateCustomer(editing.id, form);
    else addCustomer(form);
    setShowForm(false);
  };

  const onDelete = (c: Customer) => {
    if (window.confirm(`Supprimer le client « ${c.name} » ?`)) {
      deleteCustomer(c.id);
      if (selectedId === c.id) setSelectedId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-500">Gérez vos clients et consultez leur historique d'achats.</p>
        <button onClick={openAdd} className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
          + Ajouter un client
        </button>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">
          <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher un client..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 md:max-w-xs"
            />
            <span className="text-sm text-slate-500">{filtered.length} client(s)</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="px-3 py-2 font-medium">Nom</th>
                  <th className="px-3 py-2 font-medium">Téléphone</th>
                  <th className="px-3 py-2 font-medium">Email</th>
                  <th className="px-3 py-2 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => (
                  <tr
                    key={c.id}
                    onClick={() => setSelectedId(c.id)}
                    className={`cursor-pointer border-b border-slate-100 last:border-0 hover:bg-slate-50 ${selectedId === c.id ? 'bg-blue-50/60' : ''}`}
                  >
                    <td className="px-3 py-3">
                      <p className="font-medium text-slate-800">{c.name}</p>
                      <p className="text-xs text-slate-500">{c.address}</p>
                    </td>
                    <td className="px-3 py-3 text-slate-600">{c.phone}</td>
                    <td className="px-3 py-3 text-slate-600">{c.email}</td>
                    <td className="px-3 py-3">
                      <div className="flex justify-end gap-2">
                        <button onClick={(e) => { e.stopPropagation(); openEdit(c); }} className="rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-white">Modifier</button>
                        <button onClick={(e) => { e.stopPropagation(); onDelete(c); }} className="rounded-md border border-rose-200 px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50">Supprimer</button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan={4} className="px-3 py-10 text-center text-slate-500">Aucun client trouvé.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">Fiche client</h2>
          {!selected ? (
            <p className="mt-4 text-sm text-slate-500">Sélectionnez un client pour voir les détails.</p>
          ) : (
            <div className="mt-4 space-y-4">
              <div className="rounded-lg bg-slate-50 p-4">
                <p className="font-semibold text-slate-900">{selected.name}</p>
                <p className="mt-1 text-sm text-slate-600">{selected.phone}</p>
                <p className="text-sm text-slate-600">{selected.email}</p>
                <p className="text-sm text-slate-600">{selected.address}</p>
                <p className="mt-2 text-xs text-slate-500">Client depuis le {formatDate(selected.createdAt)}</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-slate-200 p-3">
                  <p className="text-xs text-slate-500">Achats</p>
                  <p className="text-lg font-bold text-slate-900">{history.length}</p>
                </div>
                <div className="rounded-lg border border-slate-200 p-3">
                  <p className="text-xs text-slate-500">Total dépensé</p>
                  <p className="text-lg font-bold text-slate-900">{formatCurrency(totalSpent)}</p>
                </div>
              </div>

              <div>
                <p className="mb-2 text-sm font-medium text-slate-700">Historique</p>
                <div className="space-y-2">
                  {history.length === 0 && <p className="text-sm text-slate-500">Aucun achat.</p>}
                  {history.map((s) => (
                    <div key={s.id} className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2 text-sm">
                      <span className="text-slate-600">{formatDate(s.date)}</span>
                      <span className="font-medium text-slate-900">{formatCurrency(s.total)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-20 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-start justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">{editing ? 'Modifier le client' : 'Nouveau client'}</h2>
                <p className="text-sm text-slate-500">Informations du client.</p>
              </div>
              <button onClick={() => setShowForm(false)} className="rounded-md px-2 py-1 text-slate-500 hover:bg-slate-100">✕</button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <label className="block text-sm">
                <span className="mb-1.5 block font-medium text-slate-700">Nom complet</span>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500" />
              </label>
              <label className="block text-sm">
                <span className="mb-1.5 block font-medium text-slate-700">Téléphone</span>
                <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500" />
              </label>
              <label className="block text-sm">
                <span className="mb-1.5 block font-medium text-slate-700">Email</span>
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500" />
              </label>
              <label className="block text-sm">
                <span className="mb-1.5 block font-medium text-slate-700">Adresse</span>
                <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500" />
              </label>
              {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setShowForm(false)} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Annuler</button>
                <button type="submit" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">{editing ? 'Enregistrer' : 'Ajouter'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
