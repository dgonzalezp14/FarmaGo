import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

// DTO para agregar o actualizar un ítem en el carrito
export interface AgregarCarritoDto {
  menuId: number;
  cantidad: number;
  precioUnitarioEnCarrito: number; 
}

// Modelo del ítem en el carrito
export interface CarritoItem {
  CarritoItemID: number;
  MenuID: number;
  Cantidad: number;
  Descripcion: string;
  PrecioUnitarioEnCarrito: number;
  menus: {
    Descripcion: string;
    Precio: number;               
    PorcentajeDescuento?: number;  
    Imagen?: string | null;
  };
}

// Modelo para respuesta al confirmar pedido
export interface PedidoConfirmado {
  mensaje: string;
  pedidoId: number;
}

@Injectable({
  providedIn: 'root',
})
export class CarritoService {
  //private apiUrl = 'http://localhost:3000';
  private apiUrl = 'http://guateplast-challenge-mrkzzcndvj.dynamic-m.com:5009';
  

  constructor(private http: HttpClient) {}

  // Agregar o actualizar un ítem en el carrito
  agregarOActualizarItem(dto: AgregarCarritoDto): Observable<CarritoItem> {
    const url = `${this.apiUrl}/carrito/items`;
    return this.http.post<CarritoItem>(url, dto);
  }

  // Obtener carrito completo
  obtenerCarrito(): Observable<CarritoItem[]> {
    const url = `${this.apiUrl}/carrito`;
    return this.http.get<CarritoItem[]>(url);
  }

  // Confirmar pedido
  confirmarPedido(dto: any = {}): Observable<PedidoConfirmado> {
    const url = `${this.apiUrl}/carrito/confirmar`;
    return this.http.post<PedidoConfirmado>(url, dto);
  }
}
