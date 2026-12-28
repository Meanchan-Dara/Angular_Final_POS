import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ManagedUser, Paged, RegisterRequest, UpdateUserRequest, User } from '@app/models';
import { Query, toParams } from './params';

const URL = '/api/users';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly http = inject(HttpClient);

  getAll(query: Query): Observable<Paged<ManagedUser>> {
    return this.http.get<Paged<ManagedUser>>(URL, { params: toParams(query) });
  }

  create(request: RegisterRequest): Observable<User> {
    return this.http.post<User>('/api/auth/register', request);
  }

  update(id: number, request: UpdateUserRequest): Observable<ManagedUser> {
    return this.http.put<ManagedUser>(`${URL}/${id}`, request);
  }

  resetPassword(id: number, newPassword: string): Observable<void> {
    return this.http.put<void>(`${URL}/${id}/reset-password`, { newPassword });
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${URL}/${id}`);
  }
}
