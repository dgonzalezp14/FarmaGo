import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators'; 
interface LoginResponse {
  access_token: string; // El campo que contiene el token, debe ser igual al definido en el backend
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private loginUrl = 'http://guateplast-challenge-mrkzzcndvj.dynamic-m.com:5009/auth/login';
  private readonly TOKEN_KEY = 'jwt_token'; // Clave para localStorage

  constructor(private http: HttpClient) {}

  /**
   * Guarda el token JWT en el almacenamiento local después de un login exitoso.
   * El token JWT recibido del backend.
   */
   public saveToken(access_token: string): void {
    if (typeof localStorage !== 'undefined') {
        localStorage.setItem(this.TOKEN_KEY, access_token);
    }
  }
  /**
   * Obtiene el token JWT del almacenamiento local.
   * Método clave que usa el Interceptor.
   * El token JWT o null si no existe.
   */
 public getToken(): string | null {
    if (typeof localStorage !== 'undefined') {
        return localStorage.getItem(this.TOKEN_KEY);
    }
    return null;
  }
  /**
   * Elimina el token (logout).
   */
  public logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
  }

  public login(credentials: any): Observable<LoginResponse> { 
    return this.http.post<LoginResponse>(this.loginUrl, credentials).pipe(
        tap(response => this.saveToken(response.access_token)) // Guardar token al éxito
    ); 
    
  }
}