import { NavLink } from 'react-router-dom';

const navItems = [
  { to: '/', label: 'Tableau de bord', icon: DashboardIcon },
  { to: '/produits', label: 'Produits', icon: BoxIcon },
  { to: '/ventes', label: 'Ventes', icon: CartIcon },
  { to: '/clients', label: 'Clients', icon: UsersIcon },
  { to: '/rapports', label: 'Rapports', icon: ChartIcon },
];

export function Sidebar() {
  return (
    <aside className="flex w-64 shrink-0 flex-col border-r border-slate-200 bg-white">
      <div className="flex h-16 items-center gap-3 border-b border-slate-200 px-6">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-sm font-bold text-white">
          GP
        </div>
        <div>
          <p className="text-sm font-bold tracking-wide text-slate-900">GESTION PRO</p>
          <p className="text-[11px] text-slate-500">Gestion de commerce</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`
            }
          >
            <item.icon />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-slate-200 px-4 py-4">
        <p className="text-xs text-slate-400">© 2026 GESTION PRO</p>
        <p className="text-xs text-slate-400">Version 1.0 — MVP</p>
      </div>
    </aside>
  );
}

function DashboardIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M3 3h8v8H3V3Zm10 0h8v5h-8V3ZM13 12h8v9h-8v-9ZM3 15h8v6H3v-6Z" />
    </svg>
  );
}
function BoxIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M21 7.5 12 2 3 7.5 12 13l9-5.5Z" />
      <path d="M3 7.5V16.5L12 22l9-5.5V7.5" />
      <path d="M12 13v9" />
    </svg>
  );
}
function CartIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M3 5h2l2.2 10.2a1 1 0 0 0 1 .8h8.7a1 1 0 0 0 1-.7L20 9H7" />
      <circle cx="9.5" cy="19" r="1.3" fill="currentColor" stroke="none" />
      <circle cx="16.5" cy="19" r="1.3" fill="currentColor" stroke="none" />
    </svg>
  );
}
function UsersIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M16 21v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1" />
      <circle cx="9" cy="7" r="3.5" />
      <path d="M22 21v-1a4 4 0 0 0-3-3.87M16 3.13a3.5 3.5 0 0 1 0 6.75" />
    </svg>
  );
}
function ChartIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M4 20h16M7 16V9m5 7V4m5 12v-7" strokeLinecap="round" />
    </svg>
  );
}
