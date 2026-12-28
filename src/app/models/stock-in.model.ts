export interface StockInRequest {
  supplierId: number;
  items: { productId: number; qty: number; cost: number }[];
}

export interface StockIn {
  id: number;
  supplierId: number;
  supplierName: string;
  itemCount: number;
  totalAmount: number;
  createdAt: string;
  createdBy: string;
}

export interface StockInDetail extends StockIn {
  items: { productId: number; productName: string; qty: number; cost: number; total: number }[];
}
