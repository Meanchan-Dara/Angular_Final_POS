import { Product } from './product.model';

export interface CartLine {
  product: Product;
  qty: number;
}

export type DiscountType = 'usd' | 'percent';
