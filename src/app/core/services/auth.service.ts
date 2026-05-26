import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { BehaviorSubject, catchError, Observable, tap, throwError } from 'rxjs';
import { LoginRequest, LoginResponse } from '../models/auth.model';
import { Result } from '../models/result.model';
import { environment } from '../../../env/enviroment';

@Injectable({ providedIn: 'root' })
export class AuthService {

  private readonly baseUrl = `${environment.apiUrl}/api/auth`;
  private readonly sessionKey = 'banco_session';

  private sessionSubject = new BehaviorSubject<LoginResponse | null>(this.getSession());
  session$ = this.sessionSubject.asObservable();

  constructor(private http: HttpClient) {}

  login(request: LoginRequest): Observable<LoginResponse> {
    // ✅ Spring devuelve AuthResponse plano (sin wrapper Result)
    return this.http.post<LoginResponse>(`${this.baseUrl}/login`, request).pipe(
      tap(session => this.guardarSesion(session)),
      catchError(error =>
        throwError(() => new Error(this.obtenerMensajeError(error, 'No se pudo iniciar sesión.')))
      )
    );
  }

  private guardarSesion(session: LoginResponse): void {
    localStorage.setItem(this.sessionKey, JSON.stringify(session));
    this.sessionSubject.next(session);
  }

  getSession(): LoginResponse | null {
    const raw = localStorage.getItem(this.sessionKey);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as LoginResponse;
    } catch {
      localStorage.removeItem(this.sessionKey);
      return null;
    }
  }

  logout(): void {
    localStorage.removeItem(this.sessionKey);
    this.sessionSubject.next(null);
  }

  isLoggedIn(): boolean {
    return this.getSession() !== null;
  }

  private obtenerMensajeError(error: unknown, mensajeDefault: string): string {
    if (error instanceof HttpErrorResponse) {
      const body = error.error as Result<unknown>;
      if (body?.errorMessage) return body.errorMessage;
      if (error.status === 401) return 'Tarjeta o contraseña incorrecta.';
      if (error.status === 403) return 'Acceso denegado.';
    }
    if (error instanceof Error) return error.message;
    return mensajeDefault;
  }
}