import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

// Interfaz de un pedido
export interface Pedido {
  PedidoID: number;
  FechaCreacion: string;
  EstadoPedido: string;
  TiempoEstimadoEntrega: string;
  total: number;
  costoEnvio: number;
  RepartidorID?: number;
  direcionEntrega: string;
}

// Interfaz de detalle de pedido
export interface DetallePedido {
  DetallePedidoID: number;
  PedidoID: number;
  MenuID: number;
  Cantidad: number;
  SubTotal: number;
  CostoEnvio: number;
  productos?: {
    ProductoID: number;
    NombreProducto: string;
  };
  menus: {
    Descripcion: string;
    Precio: number;
    Imagen: string;
    UbicacionID?: number;
  };
  ubicaciones: {
    Municipio: string;
  };
}

@Injectable({
  providedIn: 'root'
})
export class PedidosService {
  private apiUrl = 'http://guateplast-challenge-mrkzzcndvj.dynamic-m.com:5009/pedidos';

  constructor(private http: HttpClient) {}

  /**
   * Obtiene todos los pedidos del cliente autenticado
   */
  obtenerPedidosCliente(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/historial`);
  }

  /**
   * Obtiene los detalles de un pedido específico
   */
  obtenerDetallePedido(pedidoId: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/lista/${pedidoId}`);
  }

  /**
   * Marca un pedido como recibido y libera al repartidor
   */
  marcarPedidoRecibido(pedidoId: number): Observable<any> {
    return this.http.patch(`${this.apiUrl}/recibido/${pedidoId}`, {});
  }
}
