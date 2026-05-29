import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

// 🔧 Adapte cette URL à ton backend (port /api)
const API_BASE_URL = 'http://localhost:3000/api';

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private http = inject(HttpClient);

  get<T>(path: string, options: object = {}): Observable<T> {
    return this.http.get<T>(`${API_BASE_URL}${path}`, options);
  }

  post<T>(path: string, body: unknown, options: object = {}): Observable<T> {
    return this.http.post<T>(`${API_BASE_URL}${path}`, body, options);
  }

  put<T>(path: string, body: unknown, options: object = {}): Observable<T> {
    return this.http.put<T>(`${API_BASE_URL}${path}`, body, options);
  }

  delete<T>(path: string, options: object = {}): Observable<T> {
    return this.http.delete<T>(`${API_BASE_URL}${path}`, options);
  }
}
