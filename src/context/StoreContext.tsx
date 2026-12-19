import { createContext, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { initialCustomers, initialExpenses, initialProducts, initialSales } from '../data/mock';
import type { Customer, Expense, Product, Sale, SaleItem, User } from '../types';
import { uid, todayISO } from '../lib/format';

interface StoreContextValue {
  user: User | null;
  login: (email: string, name: string) => void;
  logout: () => void;

  products: Product[];
  addProduct: (data: Omit<Product, 'id'>) => void;
  updateProduct: (id: string, data: Omit<Product, 'id'>) => void;
  deleteProduct: (id: string) => void;

  customers: Customer[];
  addCustomer: (data: Omit<Customer, 'id' | 'createdAt'>) => void;
  updateCustomer: (id: string, data: Omit<Customer, 'id' | 'createdAt'>) => void;
  deleteCustomer: (id: string) => void;

  sales: Sale[];
  addSale: (payload: { customerId: string; items: { productId: string; quantity: number }[] }) => { ok: boolean; error?: string };

  expenses: Expense[];
  addExpense: (data: Omit<Expense, 'id'>) => void;
  deleteExpense: (id: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [customers, setCustomers] = useState<Customer[]>(initialCustomers);
  const [sales, setSales] = useState<Sale[]>(initialSales);
  const [expenses, setExpenses] = useState<Expense[]>(initialExpenses);

  const login = (email: string, name: string) => {
    setUser({ email, name: name || 'Commerçant', role: 'admin' });
  };
  const logout = () => setUser(null);

  const addProduct = (data: Omit<Product, 'id'>) => {
    setProducts((prev) => [{ ...data, id: uid('p') }, ...prev]);
  };
  const updateProduct = (id: string, data: Omit<Product, 'id'>) => {
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...data, id } : p)));
  };
  const deleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const addCustomer = (data: Omit<Customer, 'id' | 'createdAt'>) => {
    setCustomers((prev) => [{ ...data, id: uid('c'), createdAt: todayISO() }, ...prev]);
  };
  const updateCustomer = (id: string, data: Omit<Customer, 'id' | 'createdAt'>) => {
    setCustomers((prev) => prev.map((c) => (c.id === id ? { ...c, ...data } : c)));
  };
  const deleteCustomer = (id: string) => {
    setCustomers((prev) => prev.filter((c) => c.id !== id));
  };

  const addSale: StoreContextValue['addSale'] = ({ customerId, items }) => {
    const customer = customers.find((c) => c.id === customerId);
    if (!customer) return { ok: false, error: 'Client introuvable.' };
    if (items.length === 0) return { ok: false, error: 'Ajoutez au moins un produit.' };

    // Validate stock
    for (const it of items) {
      const product = products.find((p) => p.id === it.productId);
      if (!product) return { ok: false, error: 'Produit introuvable.' };
      if (it.quantity <= 0) return { ok: false, error: 'Quantité invalide.' };
      if (product.stock < it.quantity) {
        return { ok: false, error: `Stock insuffisant pour « ${product.name} » (reste ${product.stock}).` };
      }
    }

    const saleItems: SaleItem[] = items.map((it) => {
      const p = products.find((x) => x.id === it.productId)!;
      return {
        productId: p.id,
        productName: p.name,
        quantity: it.quantity,
        unitPrice: p.price,
        unitCost: p.cost,
      };
    });
    const total = saleItems.reduce((s, it) => s + it.quantity * it.unitPrice, 0);
    const profit = saleItems.reduce((s, it) => s + it.quantity * (it.unitPrice - it.unitCost), 0);

    const sale: Sale = {
      id: uid('v'),
      date: todayISO(),
      customerId: customer.id,
      customerName: customer.name,
      items: saleItems,
      total,
      profit,
    };

    setSales((prev) => [sale, ...prev]);
    setProducts((prev) =>
      prev.map((p) => {
        const line = items.find((it) => it.productId === p.id);
        return line ? { ...p, stock: p.stock - line.quantity } : p;
      }),
    );
    return { ok: true };
  };

  const addExpense = (data: Omit<Expense, 'id'>) => {
    setExpenses((prev) => [{ ...data, id: uid('d') }, ...prev]);
  };
  const deleteExpense = (id: string) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  };

  const value = useMemo(
    () => ({
      user, login, logout,
      products, addProduct, updateProduct, deleteProduct,
      customers, addCustomer, updateCustomer, deleteCustomer,
      sales, addSale,
      expenses, addExpense, deleteExpense,
    }),
    [user, products, customers, sales, expenses],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
