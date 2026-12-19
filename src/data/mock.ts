import type { Customer, Expense, Product, Sale } from '../types';

export const initialProducts: Product[] = [
  { id: 'p1', name: 'Riz parfumé 25kg', category: 'Alimentation', price: 18500, cost: 15500, stock: 24, minStock: 5 },
  { id: 'p2', name: 'Huile végétale 5L', category: 'Alimentation', price: 6500, cost: 5200, stock: 12, minStock: 4 },
  { id: 'p3', name: 'Sucre en poudre 1kg', category: 'Alimentation', price: 900, cost: 700, stock: 3, minStock: 10 },
  { id: 'p4', name: 'Eau minérale 1.5L (pack)', category: 'Boissons', price: 2500, cost: 1800, stock: 40, minStock: 8 },
  { id: 'p5', name: 'Jus de fruits 1L', category: 'Boissons', price: 1200, cost: 850, stock: 18, minStock: 6 },
  { id: 'p6', name: 'Savon détergent', category: 'Hygiène', price: 500, cost: 320, stock: 60, minStock: 15 },
  { id: 'p7', name: 'Lait en poudre 400g', category: 'Alimentation', price: 3200, cost: 2600, stock: 2, minStock: 5 },
  { id: 'p8', name: 'Insecticide spray', category: 'Maison', price: 2800, cost: 2100, stock: 9, minStock: 3 },
];

export const initialCustomers: Customer[] = [
  { id: 'c1', name: 'Aïcha Koné', phone: '07 01 02 03 04', email: 'aicha.kone@example.com', address: 'Cocody, Abidjan', createdAt: '2026-03-10' },
  { id: 'c2', name: 'Moussa Diallo', phone: '05 44 33 22 11', email: 'moussa.diallo@example.com', address: 'Yopougon, Abidjan', createdAt: '2026-04-02' },
  { id: 'c3', name: 'Koffi Mensah', phone: '01 55 66 77 88', email: 'koffi.mensah@example.com', address: 'Adjamé, Abidjan', createdAt: '2026-04-15' },
  { id: 'c4', name: 'Fatou Traoré', phone: '07 99 88 77 66', email: 'fatou.traore@example.com', address: 'Treichville, Abidjan', createdAt: '2026-05-01' },
];

export const initialSales: Sale[] = [
  {
    id: 'v1',
    date: '2026-05-10',
    customerId: 'c1',
    customerName: 'Aïcha Koné',
    items: [
      { productId: 'p1', productName: 'Riz parfumé 25kg', quantity: 2, unitPrice: 18500, unitCost: 15500 },
      { productId: 'p2', productName: 'Huile végétale 5L', quantity: 1, unitPrice: 6500, unitCost: 5200 },
    ],
    total: 43500,
    profit: 7300,
  },
  {
    id: 'v2',
    date: '2026-05-11',
    customerId: 'c2',
    customerName: 'Moussa Diallo',
    items: [
      { productId: 'p4', productName: 'Eau minérale 1.5L (pack)', quantity: 3, unitPrice: 2500, unitCost: 1800 },
      { productId: 'p6', productName: 'Savon détergent', quantity: 10, unitPrice: 500, unitCost: 320 },
    ],
    total: 12500,
    profit: 3900,
  },
  {
    id: 'v3',
    date: '2026-05-12',
    customerId: 'c3',
    customerName: 'Koffi Mensah',
    items: [
      { productId: 'p5', productName: 'Jus de fruits 1L', quantity: 6, unitPrice: 1200, unitCost: 850 },
    ],
    total: 7200,
    profit: 2100,
  },
  {
    id: 'v4',
    date: '2026-05-13',
    customerId: 'c4',
    customerName: 'Fatou Traoré',
    items: [
      { productId: 'p1', productName: 'Riz parfumé 25kg', quantity: 1, unitPrice: 18500, unitCost: 15500 },
      { productId: 'p3', productName: 'Sucre en poudre 1kg', quantity: 5, unitPrice: 900, unitCost: 700 },
      { productId: 'p8', productName: 'Insecticide spray', quantity: 2, unitPrice: 2800, unitCost: 2100 },
    ],
    total: 28600,
    profit: 5400,
  },
];

export const initialExpenses: Expense[] = [
  { id: 'd1', date: '2026-05-01', label: 'Loyer boutique', amount: 75000, category: 'Loyer' },
  { id: 'd2', date: '2026-05-05', label: 'Électricité', amount: 15000, category: 'Factures' },
  { id: 'd3', date: '2026-05-08', label: 'Transport marchandises', amount: 10000, category: 'Transport' },
];
