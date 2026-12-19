export type Category = 'Alimentation' | 'Boissons' | 'Hygiène' | 'Maison' | 'Autre';

export interface Product {
  id: string;
  name: string;
  category: Category;
  price: number; // prix de vente
  cost: number; // prix d'achat
  stock: number;
  minStock: number; // seuil d'alerte
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  createdAt: string;
}

export interface SaleItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  unitCost: number;
}

export interface Sale {
  id: string;
  date: string;
  customerId: string;
  customerName: string;
  items: SaleItem[];
  total: number;
  profit: number;
}

export interface Expense {
  id: string;
  date: string;
  label: string;
  amount: number;
  category: string;
}

export interface User {
  name: string;
  role: 'admin' | 'vendeur';
  email: string;
}
