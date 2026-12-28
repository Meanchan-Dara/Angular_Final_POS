import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Contact, ContactKind, ContactRequest, Paged } from '@app/models';
import { Query, toParams } from './params';

/** Customers and suppliers have the same fields and the same endpoints. */
@Injectable({ providedIn: 'root' })
export class ContactService {
  private readonly http = inject(HttpClient);

  getAll(kind: ContactKind, query: Query): Observable<Paged<Contact>> {
    return this.http.get<Paged<Contact>>(`/api/${kind}`, { params: toParams(query) });
  }

  create(kind: ContactKind, request: ContactRequest): Observable<Contact> {
    return this.http.post<Contact>(`/api/${kind}`, request);
  }

  update(kind: ContactKind, id: number, request: ContactRequest): Observable<Contact> {
    return this.http.put<Contact>(`/api/${kind}/${id}`, request);
  }

  delete(kind: ContactKind, id: number): Observable<void> {
    return this.http.delete<void>(`/api/${kind}/${id}`);
  }
}
