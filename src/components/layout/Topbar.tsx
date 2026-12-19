import { useLocation } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';

const titles: Record<string, string> = {
  '/': 'Tableau de bord',
  '/produits': 'Gestion des produits',
  '/ventes': 'Gestion des ventes',
  '/clients': 'Gestion des clients',
  '/rapports': 'Rapports & statistiques',
};

export function Topbar() {
  const { pathname } = useLocation();
  const { user, logout } = useStore();
  const title = titles[pathname] ?? 'GESTION PRO';

  return (
    <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-6">
      <div>
        <h1 className="text-lg font-semibold text-slate-900">{title}</h1>
        <p className="text-xs text-slate-500">Bienvenue dans votre espace de gestion</p>
      </div>
      <div className="flex items-center gap-4">
        <div className="text-right">
          <p className="text-sm font-medium text-slate-800">{user?.name ?? 'Utilisateur'}</p>
          <p className="text-xs text-slate-500">{user?.role === 'admin' ? 'Administrateur' : 'Vendeur'}</p>
        </div>
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-700">
          {(user?.name ?? 'U').slice(0, 1).toUpperCase()}
        </div>
        <button
          onClick={logout}
          className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
        >
          Déconnexion
        </button>
      </div>
    </header>
  );
}
