import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, tap, throwError } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  ApiMessageResponse,
  PaginatedResponse,
} from '../../../core/models/api-response.model';
import { DashboardService } from '../../dashboard/services/dashboard.service';
import {
  CreateUserPayload,
  UpdateUserPayload,
  User,
  UserQueryParams,
} from '../models/user.model';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private readonly http = inject(HttpClient);
  private readonly dashboardService = inject(DashboardService);
  private readonly baseUrl = `${environment.apiUrl}/users`;

  getUsers(query: UserQueryParams): Observable<PaginatedResponse<User>> {
    const params = new HttpParams()
      .set('search', query.search.trim())
      .set('role', query.role)
      .set('status', query.status)
      .set('page', String(query.page))
      .set('pageSize', String(query.pageSize));

    return this.http
      .get<PaginatedResponse<User>>(this.baseUrl, { params })
      .pipe(catchError((error: unknown) => throwError(() => error)));
  }

  createUser(payload: CreateUserPayload): Observable<User> {
    return this.http.post<User>(this.baseUrl, payload).pipe(
      tap(() => this.dashboardService.invalidateCache()),
      catchError((error: unknown) => throwError(() => error))
    );
  }

  updateUser(userId: string, payload: UpdateUserPayload): Observable<User> {
    return this.http.put<User>(`${this.baseUrl}/${userId}`, payload).pipe(
      tap(() => this.dashboardService.invalidateCache()),
      catchError((error: unknown) => throwError(() => error))
    );
  }

  deleteUser(userId: string): Observable<ApiMessageResponse> {
    return this.http.delete<ApiMessageResponse>(`${this.baseUrl}/${userId}`).pipe(
      tap(() => this.dashboardService.invalidateCache()),
      catchError((error: unknown) => throwError(() => error))
    );
  }
}
