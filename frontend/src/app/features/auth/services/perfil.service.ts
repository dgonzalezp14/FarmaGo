import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

// Interfaz que define los datos del cliente
export interface Cliente {
  ClienteID: number;
  Nombres?: string;
  Apellidos?: string;
  Celular?: string;
  Correo?: string;
  calle?: string;
  colonia?: string;
  avenida?: string;
  numero_casa?: string;
  departamento?: string;
  zona?: string;
  municipio?: string;
  LatitudDireccion_Default?: number;
  LongitudDireccion_Default?: number;
  LatitudDireccion_Actual?: number;
  LongitudDireccion_Actual?: number;
}

export interface PerfilResponse {
  mensaje: string;
  cliente: Cliente;
}

@Injectable({
  providedIn: 'root'
})
export class PerfilService {
  private apiUrl = 'http://guateplast-challenge-mrkzzcndvj.dynamic-m.com:5009/perfil';

  constructor(private http: HttpClient) {}

  // Obtener el perfil del cliente logueado
 obtenerPerfil(): Observable<PerfilResponse> {
    return this.http.get<PerfilResponse>(this.apiUrl);
  }
  // Actualizar el perfil del cliente
  actualizarPerfil(datos: Partial<Cliente>): Observable<Cliente> {
    return this.http.patch<Cliente>(this.apiUrl, datos);
  }
  cambiarContrasena(datos: { actual: string; nueva: string }): Observable<any> {
  return this.http.patch(`${this.apiUrl}/contrasena`, datos);
}
}
