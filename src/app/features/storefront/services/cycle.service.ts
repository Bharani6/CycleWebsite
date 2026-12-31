import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  CreateOrderPayload,
  Cycle,
  CyclePayload,
  CycleQueryParams,
  OrderRecord,
} from '../models/cycle.model';

@Injectable({
  providedIn: 'root',
})
export class CycleService {
  private readonly http = inject(HttpClient);
  private readonly cyclesUrl = `${environment.apiUrl}/cycles`;
  private readonly ordersUrl = `${environment.apiUrl}/orders`;

  getCycles(query: CycleQueryParams = {}): Observable<readonly Cycle[]> {
    let params = new HttpParams();

    if (query.search?.trim()) {
      params = params.set('search', query.search.trim());
    }
    if (query.category && query.category !== 'All') {
      params = params.set('category', query.category);
    }
    if (query.brand && query.brand !== 'All') {
      params = params.set('brand', query.brand);
    }
    if (query.wheelSize && query.wheelSize !== 'All') {
      params = params.set('wheelSize', query.wheelSize);
    }
    if (query.frameSize && query.frameSize !== 'All') {
      params = params.set('frameSize', query.frameSize);
    }
    if (query.maxPrice != null && query.maxPrice > 0) {
      params = params.set('maxPrice', String(query.maxPrice));
    }
    if (query.inStockOnly) {
      params = params.set('inStockOnly', 'true');
    }
    if (query.sort) {
      params = params.set('sort', query.sort);
    }

    return this.http.get<Cycle[]>(this.cyclesUrl, { params });
  }

  getFeaturedCycles(): Observable<readonly Cycle[]> {
    return this.getCycles({ sort: 'featured' }).pipe(
      map((cycles) => cycles.filter((c) => c.featured).slice(0, 6))
    );
  }

  getCycleBySlug(slug: string): Observable<Cycle> {
    return this.http.get<Cycle>(`${this.cyclesUrl}/${encodeURIComponent(slug)}`);
  }

  createCycle(payload: CyclePayload): Observable<Cycle> {
    return this.http.post<Cycle>(this.cyclesUrl, payload);
  }

  updateCycle(id: string, payload: CyclePayload): Observable<Cycle> {
    return this.http.put<Cycle>(`${this.cyclesUrl}/${encodeURIComponent(id)}`, payload);
  }

  deleteCycle(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(
      `${this.cyclesUrl}/${encodeURIComponent(id)}`
    );
  }

  createOrder(payload: CreateOrderPayload): Observable<OrderRecord> {
    return this.http.post<OrderRecord>(this.ordersUrl, payload);
  }

  getOrders(): Observable<readonly OrderRecord[]> {
    return this.http.get<OrderRecord[]>(this.ordersUrl);
  }
}
