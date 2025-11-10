// src/app/menu/menu-detalle/menu-detalle.component.ts

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms'; 
import { MatCardModule } from '@angular/material/card'; 
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MenuItem, MenuDashboardService } from '../auth/services/menu.dashboard.service';
import { CarritoService } from '../auth/services/carrito.service';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenav, MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatInputModule } from '@angular/material/input'; 
import { AuthService } from '../auth/services/auth.service';
import { SidebarComponent } from '../../shared/sidebar/sidebar.component';
import { BottomNavComponent } from '../../shared/bottomnav/bottom-nav.component';
import { AppHeaderComponent } from '../../shared/header/header.component';

@Component({
  selector: 'app-menu-detalle',
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule, 
    MatCardModule, 
    MatIconModule, 
    MatButtonModule, 
     CommonModule,
    FormsModule, 
    MatCardModule,
    MatGridListModule,
    MatIconModule,
    MatToolbarModule,
    MatSidenavModule,
    MatButtonModule,
    MatListModule,
    MatInputModule,
    SidebarComponent,
    AppHeaderComponent,
    BottomNavComponent
  ],
  templateUrl: './busqueda.component.html', 
  styleUrls: ['./busqueda.component.css']
})
export class BusquedaComponent implements OnInit {
  menuDetalle: MenuItem | null = null;
  isLoading: boolean = false;
  cantidades: { [menuId: number]: number } = {};
  
  private apiUrl = 'http://guateplast-challenge-mrkzzcndvj.dynamic-m.com:5009/menus';

  constructor(
    private route: ActivatedRoute,
    private http: HttpClient,
    private carritoService: CarritoService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.loadMenuDetalle(Number(id));
      }
    });
  }

  loadMenuDetalle(menuId: number) {
    this.isLoading = true;
    this.http.get<MenuItem>(`${this.apiUrl}/busqueda/${menuId}`)
      .subscribe({
        next: (data) => {
          this.menuDetalle = data;
          this.cantidades[menuId] = 1; 
          this.isLoading = false;
        },
        error: (err) => {
          console.error('Error cargando detalle:', err);
          this.isLoading = false;
          this.menuDetalle = null;
          alert('No se pudo cargar el detalle del platillo.');
        }
      });
  }
  
  getCantidad(menuId: number): number {
    return this.cantidades[menuId] || 1;
  }

  cambiarCantidad(menuId: number, delta: number): void {
    const nuevaCantidad = this.getCantidad(menuId) + delta;
    if (nuevaCantidad >= 1 && nuevaCantidad <= 99) {
      this.cantidades[menuId] = nuevaCantidad;
    }
  }

agregarAlCarrito(menu: MenuItem): void {
  const cantidad = this.getCantidad(menu.MenuID);

  // Calcular precio final con descuento
  const precioOriginal = menu.Precio;
  const descuento = (menu.PorcentajeDescuento ?? 0);
  const precioFinal = precioOriginal * (1 - descuento / 100);

  const dto = { 
    menuId: menu.MenuID, 
    cantidad,
    precioUnitarioEnCarrito: precioFinal
  };

  this.isLoading = true;
  this.carritoService.agregarOActualizarItem(dto).subscribe({
    next: () => alert(`¡${cantidad} producto(s) agregado(s) al carrito!`),
    error: (err) => this.manejarError(err),
    complete: () => this.isLoading = false
  });
}

  private manejarError(err: any) {
    console.error('Error:', err);
    alert('Ocurrió un error. Intenta nuevamente.');
    this.isLoading = false;
  }
  cancelarAccion(menu: MenuItem): void {
    this.cantidades[menu.MenuID] = 1;
  }
}