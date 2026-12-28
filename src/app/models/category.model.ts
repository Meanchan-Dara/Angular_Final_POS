export interface Category {
  id: number;
  name: string;
  isActive: boolean;
  productCount: number;
  createdAt: string;
  updatedAt: string | null;
}

export interface CategoryRequest {
  name: string;
  isActive: boolean;
}
