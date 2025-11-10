import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Factura {
  FacturaID: number;
  Total: number;
  FechaEmision: string;
  DetallePedidoID: number;
  cliente?: {
    Nombres: string;
    Apellidos: string;
    Correo?: string;
    Celular?: string;
  };
  metodoPago?: {
    Descripcion: string;
  };
}

export interface DetalleFactura {
  DetallePedidoID: number;
  PedidoID: number;
  Cantidad: number;
  SubTotal: number;
  CostoEnvio: number;
  menus: {
    Descripcion: string;
    Precio: number;
  };
}

@Injectable({
  providedIn: 'root'
})
export class FacturasService {

  //private baseUrl = 'http://localhost:3000/facturas'; // Ajustar según tu backend
  private baseUrl = 'http://guateplast-challenge-mrkzzcndvj.dynamic-m.com:5009/facturas';
  

  constructor(private http: HttpClient) {}

  /** Obtener todas las facturas del cliente */
  obtenerFacturasCliente(): Observable<Factura[]> {
    return this.http.get<Factura[]>(`${this.baseUrl}`);
  }

  /** Obtener detalles de una factura específica (por DetallePedidoID) */
  obtenerDetalleFactura(detallePedidoId: number): Observable<DetalleFactura[]> {
    return this.http.get<DetalleFactura[]>(`${this.baseUrl}/detalle/${detallePedidoId}`);
  }
}
