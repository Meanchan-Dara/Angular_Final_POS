export type SaleStatus = 'Completed' | 'Cancelled';
export type PaymentMethod = 'Cash' | 'KHQR' | 'Card';
export type Currency = 'USD' | 'KHR';

export interface Payment {
  method: PaymentMethod;
  currency: Currency;
  amount: number;
}

export interface SaleRequest {
  customerId: number | null;
  discount: number;
  items: { productId: number; qty: number }[];
  payments: Payment[];
}

export interface Sale {
  id: number;
  invoiceNo: string;
  saleDate: string;
  cashier: string;
  customerName: string | null;
  itemCount: number;
  subTotal: number;
  discount: number;
  totalAmount: number;
  status: SaleStatus;
}

export interface SaleDetail extends Sale {
  items: { productId: number; productName: string; qty: number; price: number; total: number }[];
  payments: (Payment & { exchangeRate: number })[];
  paidAmount: number;
  changeAmount: number;
}
