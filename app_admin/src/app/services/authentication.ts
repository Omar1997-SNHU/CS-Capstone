import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthResponse } from '../models/auth-response';
import { User } from '../models/user';
import { Storage } from '../storage';

/**
 * @service AuthenticationService
 * Handles login/registration requests and JWT persistence for the admin SPA.
 * Token is stored via the Storage abstraction (sessionStorage wrapper).
 */
@Injectable({
  providedIn: 'root'
})
export class AuthenticationService {

  constructor(
    private http: HttpClient,
    private storage: Storage
  ) {}

  /** Authenticates a user and returns a signed JWT. */
  public login(user: User, password: string): Observable<AuthResponse> {
    return this.handleAuthApiCall('login', user, password);
  }

  /** Registers a new user and returns a signed JWT. */
  public register(user: User, password: string): Observable<AuthResponse> {
    return this.handleAuthApiCall('register', user, password);
  }

  /** Shared POST helper — login and register use the same payload shape. */
  private handleAuthApiCall(
    endpoint: string,
    user: User,
    password: string
  ): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(
      `http://localhost:3000/api/${endpoint}`,
      { name: user.name, email: user.email, password }
    );
  }

  /** Persists the JWT after a successful login or registration. */
  public saveToken(token: string): void {
    this.storage.setItem('travlr-token', token);
  }

  /** Returns the stored JWT, or null if not logged in. */
  public getToken(): string | null {
    return this.storage.getItem('travlr-token');
  }

  /** Removes the stored JWT, logging the user out. */
  public logout(): void {
    this.storage.removeItem('travlr-token');
  }

  /** Returns true if a token exists and its exp claim is in the future. */
  public isLoggedIn(): boolean {
    const token = this.getToken();
    if (!token) return false;
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.exp > Date.now() / 1000;
  }

  /** Decodes the JWT payload and returns the current User, or null if expired. */
  public getCurrentUser(): User | null {
    if (!this.isLoggedIn()) return null;
    const token = this.getToken()!;
    const payload = JSON.parse(atob(token.split('.')[1]));
    return { _id: payload._id, email: payload.email, name: payload.name };
  }
}