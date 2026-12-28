import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Category, CategoryRequest } from '@app/models';
import { Query, toParams } from './params';

const URL = '/api/categories';

@Injectable({ providedIn: 'root' })
export class CategoryService {
  private readonly http = inject(HttpClient);

  /** Categories have no pages: the backend returns all of them. */
  getAll(query: Query = {}): Observable<Category[]> {
    return this.http.get<Category[]>(URL, { params: toParams(query) });
  }

  create(request: CategoryRequest): Observable<Category> {
    return this.http.post<Category>(URL, request);
  }

  update(id: number, request: CategoryRequest): Observable<Category> {
    return this.http.put<Category>(`${URL}/${id}`, request);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${URL}/${id}`);
  }
}
