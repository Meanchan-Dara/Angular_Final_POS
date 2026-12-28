import { Currency, PaymentMethod } from './sale.model';

export interface SalesSummary {
  saleCount: number;
  revenue: number;
  cost: number;
  profit: number;
}

export interface DailySales extends SalesSummary {
  date: string;
}

export interface TopProduct {
  productId: number;
  productName: string;
  qtySold: number;
  amount: number;
}

export interface Dashboard {
  today: SalesSummary;
  thisMonth: SalesSummary;
  last7Days: DailySales[];
  topProducts: TopProduct[];
  lowStockCount: number;
  lowStockProducts: {
    productId: number;
    productName: string;
    qtyInStock: number;
    reorderLevel: number;
  }[];
}

export interface SalesReport {
  from: string;
  to: string;
  total: SalesSummary;
  days: DailySales[];
}

export interface PaymentReport {
  from: string;
  to: string;
  payments: {
    method: PaymentMethod;
    currency: Currency;
    count: number;
    amount: number;
    amountUsd: number;
  }[];
  totalReceived: number;
  totalSales: number;
  changeGiven: number;
}
