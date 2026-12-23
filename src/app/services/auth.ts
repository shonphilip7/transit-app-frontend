import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, tap, finalize } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthResponse, RegisterPayload, User, LoginPayload } from '../models/auth.model';

@Injectable({
  providedIn: 'root',
})
export class Auth {
  private readonly http = inject(HttpClient); //replaces constructor(private http: HttpClient) in v14+
  private readonly apiUrl = environment.apiUrl;

  private readonly tokenKey = 'auth_token';
  private readonly userKey = 'auth_user';

  /*
  signal(): Automatically notifies Angular whenever this value changes so any UI template
  depending on it updates immediately avoiding RxJS subscription boilerplate in v16+
  */
  private readonly _token = signal<string | null>(localStorage.getItem(this.tokenKey));
  private readonly _currentUser = signal<User | null>(this.loadStoredUser());

  readonly token = this._token.asReadonly();
  readonly currentUser = this._currentUser.asReadonly();
  // Evaluated to true if token present else false
  readonly isAuthenticated = computed(() => this._token() !== null);

  register(payload: RegisterPayload): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.apiUrl}/register`, payload)
      .pipe(tap((response) => this.persistSession(response))); //Intercept the result so update signal
  }

  login(payload: LoginPayload): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.apiUrl}/login`, payload)
      .pipe(tap((response) => this.persistSession(response)));
  }

  /* Don't care about the response shape, hence, unknown. Finalize is used to clean-up all type
  of responses like 401, 200, 201 etc.*/
  logout(): Observable<unknown> {
    return this.http.post(`${this.apiUrl}/logout`, {}).pipe(finalize(() => this.clearSession()));
  }

  clearSession(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
    this._token.set(null);
    this._currentUser.set(null);
  }

  private persistSession(response: AuthResponse): void {
    localStorage.setItem(this.tokenKey, response.token);
    localStorage.setItem(this.userKey, JSON.stringify(response.user));
    this._token.set(response.token);
    this._currentUser.set(response.user);
  }

  private loadStoredUser(): User | null {
    const raw = localStorage.getItem(this.userKey);
    if (!raw) {
      return null;
    }

    try {
      return JSON.parse(raw) as User;
    } catch {
      return null;
    }
  }
}
