import { Injectable } from '@angular/core';

export interface Stop { code: number; name: string; lat: number; lon: number; sign?: string; english?: string; street?: string }
export interface Route { RouteCode: number; LineID: string; RouteDescr: string; RouteDescrEng?: string }
export interface Board {
  checked: string;
  available: boolean;
  arrivals: {vehicle: {route: number; bus: number}; due: string; seen: string; estimated: boolean}[];
}

@Injectable({providedIn: 'root'})
export class Api {
  private token = '';

  // Spring changes the CSRF token on login and logout. Fetch it with the session.
  async session() {
    const session = await this.request<{email: string | null; token: string}>('/session');
    this.token = session.token;
    return session.email;
  }

  async request<T = void>(path: string, method = 'GET', data?: unknown): Promise<T> {
    const headers = new Headers();
    if (method !== 'GET') headers.set('X-CSRF-TOKEN', this.token);
    if (data && !(data instanceof URLSearchParams)) headers.set('Content-Type', 'application/json');
    const response = await fetch('/api' + path, {
      method, headers, body: data instanceof URLSearchParams ? data : JSON.stringify(data),
      signal: AbortSignal.timeout(10000)
    });
    if (!response.ok) {
      if ((response.status === 401 || response.status === 403) && path !== '/login') location.reload();
      throw response.status;
    }
    const result = await response.text();
    return JSON.parse(result || 'null');
  }
}
