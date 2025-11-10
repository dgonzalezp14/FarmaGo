import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http'; 
import { Observable } from 'rxjs';

export interface MenuItem {
MenuID: number;
 Precio: number;
 Descripcion: string;
 Imagen?: string | null;
 productos?: { NombreProducto?: string | null };
 ubicaciones?: { Municipio?: string | null }; 
 PorcentajeDescuento: number;
}

export interface DescuentoItem extends MenuItem {
}

@Injectable({ providedIn: 'root' })
export class MenuDashboardService {
//private apiUrl = 'http://localhost:3000/menus'; 
private apiUrl = 'http://guateplast-challenge-mrkzzcndvj.dynamic-m.com:5009/menus'; 

 constructor(private http: HttpClient) {}

// MÉTODO AÑADIDO PARA LA BÚSQUEDA REACTIVA

public searchMenus(query: string): Observable<MenuItem[]> {
 // HttpParams para configurar el parámetro de consulta 'q'
 const params = new HttpParams().set('q', query);

 // Llama al endpoint 'search' pasando los parámetros
 return this.http.get<MenuItem[]>(`${this.apiUrl}/search`, { params: params });
 }
  
 public obtenerMasVendidos(): Observable<MenuItem[]> {
 return this.http.get<MenuItem[]>(`${this.apiUrl}/mas-vendidos`);
 }
 public obtenerDescuentos(): Observable<DescuentoItem[]> {
 return this.http.get<DescuentoItem[]>(`${this.apiUrl}/descuentos`);
 }

 public obtenerRecomendaciones(): Observable<MenuItem[]> {
 return this.http.get<MenuItem[]>(`${this.apiUrl}/recomendaciones`);
 }
}