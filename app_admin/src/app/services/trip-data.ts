import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Trip } from '../models/trip';
import { AuthenticationService } from './authentication';

export type SortField = 'name' | 'perPerson' | 'start' | 'length';
export type SortOrder = 'asc' | 'desc';

@Injectable({ providedIn: 'root' })
export class TripDataService {
  private apiBaseUrl = 'http://localhost:3000/api/';

  // Map cache: O(1) lookup by trip code; cleared on any mutation
  private cache = new Map<string, Trip>();

  constructor(private http: HttpClient, private authService: AuthenticationService) {}

  // Builds Authorization header for protected routes
  private getAuthHeaders(): HttpHeaders {
    return new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${this.authService.getToken()}`
    });
  }

  clearCache(): void { this.cache.clear(); }

  // Fetches trips with optional server-side sort/pagination; populates cache
  getTrips(sortBy?: SortField, order: SortOrder = 'asc', page = 1, limit = 10): Observable<Trip[]> {
    let params = new HttpParams().set('page', page).set('limit', limit);
    if (sortBy) params = params.set('sortBy', sortBy).set('order', order);
    return this.http.get<Trip[]>(`${this.apiBaseUrl}trips`, { params }).pipe(
      tap(trips => trips.forEach(t => this.cache.set(t.code, t)))
    );
  }

  // Returns from cache (O(1)) if available; otherwise calls API and caches result
  getTrip(tripCode: string): Observable<Trip[]> {
    if (this.cache.has(tripCode)) return of([this.cache.get(tripCode)!]);
    return this.http.get<Trip[]>(`${this.apiBaseUrl}trips/${tripCode}`).pipe(
      tap(trips => { if (trips.length) this.cache.set(tripCode, trips[0]); })
    );
  }

  addTrip(trip: Trip): Observable<Trip> {
    this.clearCache();
    return this.http.post<Trip>(`${this.apiBaseUrl}trips`, trip, { headers: this.getAuthHeaders() });
  }

  updateTrip(trip: Trip): Observable<Trip> {
    this.clearCache();
    return this.http.put<Trip>(`${this.apiBaseUrl}trips/${trip.code}`, trip, { headers: this.getAuthHeaders() });
  }

  deleteTrip(tripCode: string): Observable<any> {
    this.clearCache();
    return this.http.delete(`${this.apiBaseUrl}trips/${tripCode}`, { headers: this.getAuthHeaders() });
  }

  // Linear search O(n): matches keyword against name, resort, description
  filterByKeyword(trips: Trip[], keyword: string): Trip[] {
    const term = keyword.trim().toLowerCase();
    if (!term) return trips;
    return trips.filter(t =>
      t.name.toLowerCase().includes(term) ||
      t.resort.toLowerCase().includes(term) ||
      t.description.toLowerCase().includes(term)
    );
  }

  // Timsort O(n log n): handles string, numeric (perPerson), and date (start) fields
  sortTrips(trips: Trip[], field: SortField, order: SortOrder = 'asc'): Trip[] {
    return [...trips].sort((a, b) => {
      if (field === 'perPerson') {
        const va = parseFloat(a.perPerson.replace(/[^0-9.]/g, ''));
        const vb = parseFloat(b.perPerson.replace(/[^0-9.]/g, ''));
        return order === 'asc' ? va - vb : vb - va;
      }
      if (field === 'start') {
        const va = new Date(a.start).getTime();
        const vb = new Date(b.start).getTime();
        return order === 'asc' ? va - vb : vb - va;
      }
      const va = (a[field] as string).toLowerCase();
      const vb = (b[field] as string).toLowerCase();
      const cmp = va < vb ? -1 : va > vb ? 1 : 0;
      return order === 'asc' ? cmp : -cmp;
    });
  }

  // Binary search O(log n): input must be sorted ascending by code
  binarySearchByCode(sortedTrips: Trip[], code: string): Trip | null {
    let lo = 0, hi = sortedTrips.length - 1;
    const target = code.toUpperCase();
    while (lo <= hi) {
      const mid = Math.floor((lo + hi) / 2);
      const midCode = sortedTrips[mid].code.toUpperCase();
      if (midCode === target) return sortedTrips[mid];
      if (midCode < target) lo = mid + 1; else hi = mid - 1;
    }
    return null;
  }

  // Price range filter O(n): strips currency chars before numeric comparison
  filterByPriceRange(trips: Trip[], min: number, max: number): Trip[] {
    return trips.filter(t => {
      const price = parseFloat(t.perPerson.replace(/[^0-9.]/g, ''));
      return price >= min && price <= max;
    });
  }
}