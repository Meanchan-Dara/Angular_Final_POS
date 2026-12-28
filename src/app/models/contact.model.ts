/** Customers and suppliers have the same fields. */
export type ContactKind = 'customers' | 'suppliers';

export interface Contact {
  id: number;
  name: string;
  tel: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string | null;
}

export interface ContactRequest {
  name: string;
  tel: string | null;
  isActive: boolean;
}
