import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Dashboard, PaymentReport, SalesReport, TopProduct } from '@app/models';
import { toParams } from './params';

const URL = '/api/reports';

@Injectable({ providedIn: 'root' })
export class ReportService {
  private readonly http = inject(HttpClient);

  getDashboard(): Observable<Dashboard> {
    return this.http.get<Dashboard>(`${URL}/dashboard`);
  }

  getSales(from: string, to: string): Observable<SalesReport> {
    return this.http.get<SalesReport>(`${URL}/sales`, { params: toParams({ from, to }) });
  }

  getTopProducts(from: string, to: string, top = 10): Observable<TopProduct[]> {
    return this.http.get<TopProduct[]>(`${URL}/top-products`, {
      params: toParams({ from, to, top }),
    });
  }

  getPayments(from: string, to: string): Observable<PaymentReport> {
    return this.http.get<PaymentReport>(`${URL}/payments`, { params: toParams({ from, to }) });
  }
}
