import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, shareReplay, throwError } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { DashboardOverview } from '../models/dashboard.model';

@Injectable({
  providedIn: 'root',
})
export class DashboardService {
  private readonly http = inject(HttpClient);
  private readonly endpoint = `${environment.apiUrl}/dashboard`;
  private overviewCache$: Observable<DashboardOverview> | null = null;

  getOverview(forceRefresh = false): Observable<DashboardOverview> {
    if (!this.overviewCache$ || forceRefresh) {
      this.overviewCache$ = this.http.get<DashboardOverview>(this.endpoint).pipe(
        catchError((error: unknown) => {
          this.overviewCache$ = null;
          return throwError(() => error);
        }),
        shareReplay({ bufferSize: 1, refCount: true })
      );
    }
    return this.overviewCache$;
  }

  invalidateCache(): void {
    this.overviewCache$ = null;
  }
}
