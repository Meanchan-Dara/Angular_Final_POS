export interface Product {
  id: number;
  categoryId: number;
  categoryName: string;
  name: string;
  barcode: string | null;
  costPrice: number;
  sellPrice: number;
  qtyInStock: number;
  reorderLevel: number;
  isLowStock: boolean;
  photo: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string | null;
}

export interface ProductRequest {
  categoryId: number;
  name: string;
  barcode: string | null;
  costPrice: number;
  sellPrice: number;
  reorderLevel: number;
  isActive: boolean;
}
