import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Paged, Sale, SaleDetail, SaleRequest } from '@app/models';
import { Query, toParams } from './params';

const URL = '/api/sales';

@Injectable({ providedIn: 'root' })
export class SaleService {
  private readonly http = inject(HttpClient);

  getAll(query: Query): Observable<Paged<Sale>> {
    return this.http.get<Paged<Sale>>(URL, { params: toParams(query) });
  }

  getById(id: number): Observable<SaleDetail> {
    return this.http.get<SaleDetail>(`${URL}/${id}`);
  }

  getExchangeRate(): Observable<{ khrPerUsd: number }> {
    return this.http.get<{ khrPerUsd: number }>(`${URL}/exchange-rate`);
  }

  create(request: SaleRequest): Observable<SaleDetail> {
    return this.http.post<SaleDetail>(URL, request);
  }

  cancel(id: number): Observable<SaleDetail> {
    return this.http.put<SaleDetail>(`${URL}/${id}/cancel`, null);
  }
}
