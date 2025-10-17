import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

interface AgregarCarritoDto {
  menuId: number;
  cantidad: number;
}

interface CarritoItem {
  CarritoItemID: number;
  MenuID: number;
  Cantidad: number;
  Descripcion: String; 
}

interface PedidoConfirmado {
  mensaje: string;
  pedidoId: number;
}


@Injectable({
  providedIn: 'root' 
})
export class CarritoService {
  private apiUrl = 'http://localhost:3000'; 

  constructor(private http: HttpClient) {}

  
  agregarOActualizarItem(dto: AgregarCarritoDto): Observable<CarritoItem> {
    const url = `${this.apiUrl}/carrito/items`;
    return this.http.post<CarritoItem>(url, dto);
  }


  obtenerCarrito(): Observable<CarritoItem[]> {
    const url = `${this.apiUrl}/carrito`;
    return this.http.get<CarritoItem[]>(url);
  }

  confirmarPedido(dto: any = {}): Observable<PedidoConfirmado> {
    const url = `${this.apiUrl}/carrito/confirmar`;
    return this.http.post<PedidoConfirmado>(url, dto);
  }
}