import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Paged, Product, ProductRequest } from '@app/models';
import { Query, toParams } from './params';

const URL = '/api/products';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly http = inject(HttpClient);

  getAll(query: Query): Observable<Paged<Product>> {
    return this.http.get<Paged<Product>>(URL, { params: toParams(query) });
  }

  getById(id: number): Observable<Product> {
    return this.http.get<Product>(`${URL}/${id}`);
  }

  getByBarcode(barcode: string): Observable<Product> {
    return this.http.get<Product>(`${URL}/barcode/${encodeURIComponent(barcode)}`);
  }

  create(request: ProductRequest): Observable<Product> {
    return this.http.post<Product>(URL, request);
  }

  update(id: number, request: ProductRequest): Observable<Product> {
    return this.http.put<Product>(`${URL}/${id}`, request);
  }

  updatePhoto(id: number, file: File): Observable<Product> {
    const form = new FormData();
    form.append('file', file);
    return this.http.put<Product>(`${URL}/${id}/photo`, form);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${URL}/${id}`);
  }
}
