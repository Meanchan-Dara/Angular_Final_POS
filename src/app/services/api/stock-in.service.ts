import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Paged, StockIn, StockInDetail, StockInRequest } from '@app/models';
import { Query, toParams } from './params';

const URL = '/api/stock-ins';

@Injectable({ providedIn: 'root' })
export class StockInService {
  private readonly http = inject(HttpClient);

  getAll(query: Query): Observable<Paged<StockIn>> {
    return this.http.get<Paged<StockIn>>(URL, { params: toParams(query) });
  }

  getById(id: number): Observable<StockInDetail> {
    return this.http.get<StockInDetail>(`${URL}/${id}`);
  }

  create(request: StockInRequest): Observable<StockInDetail> {
    return this.http.post<StockInDetail>(URL, request);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${URL}/${id}`);
  }
}
