import { Component, Inject, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms'; 
import { MatCardModule } from '@angular/material/card'; 
import { MatGridListModule } from '@angular/material/grid-list';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenav, MatSidenavModule } from '@angular/material/sidenav';
import { MatButtonModule } from '@angular/material/button';
import { MatListModule } from '@angular/material/list';
import { MatInputModule } from '@angular/material/input'; 
import { CarritoService, AgregarCarritoDto } from '../auth/services/carrito.service';
import { AuthService } from '../auth/services/auth.service';
import { SidebarComponent } from '../../shared/sidebar/sidebar.component';
import { BottomNavComponent } from '../../shared/bottomnav/bottom-nav.component';
import { AppHeaderComponent } from '../../shared/header/header.component';
import { MenuItem } from '../auth/services/menu.dashboard.service';


@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [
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
  templateUrl: './menu.component.html',
  styleUrls: ['./menu.component.css'],
})
export class MenuComponent implements OnInit {
  menus: any[] = [];
  categoriaId!: number;
  isLoading: boolean = false; 
  cantidades: { [menuId: number]: number } = {};

  private apiUrl = 'http://guateplast-challenge-mrkzzcndvj.dynamic-m.com:5009/menus';

  constructor(
    private http: HttpClient, 
    private route: ActivatedRoute,
    private carritoService: CarritoService,
    private authService: AuthService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    if (!this.authService.getToken()) {
      alert('Debes iniciar sesión primero.');
      this.authService.logout();
      this.router.navigate(['/login']);
      return;
    }

    this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      if (id) {
        this.categoriaId = Number(id);
        if (isNaN(this.categoriaId)) {
          alert('Categoría inválida.');
          return;
        }
        this.loadMenusPorCategoria();
      } else {
        this.loadTodosLosMenus();
      }
    });
  }

  // Cargar menús de una categoría
  loadMenusPorCategoria() {
    this.isLoading = true;
    this.http.get<any[]>(`${this.apiUrl}/categoria/${this.categoriaId}`)
      .subscribe({
        next: (data) => {
          console.log(data);
          this.menus = this.procesarImagenes(data);
          this.isLoading = false;
        },
        error: (err) => this.manejarError(err)
      });
  }

  // Cargar todos los menús
  loadTodosLosMenus() {
    this.isLoading = true;
    this.http.get<any[]>(`${this.apiUrl}/todo`)
      .subscribe({
        next: (data) => {
          this.menus = this.procesarImagenes(data);
          this.isLoading = false;
        },
        error: (err) => this.manejarError(err)
      });
  }

  // Convertir la imagen de Buffer/Base64 a formato usable por <img>
  private procesarImagenes(menus: any[]): any[] {
    return menus.map(menu => ({
      ...menu,
      Imagen: menu.Imagen || null
    }));
  }

  // Convertir a Base64 compatible
  private convertToBase64(imagen: any): string {
    if (imagen instanceof ArrayBuffer) {
      return btoa(String.fromCharCode(...new Uint8Array(imagen)));
    }
    if (typeof imagen === 'string') {
      return btoa(imagen);
    }
    return '';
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

agregarAlCarrito(menu: MenuItem) {

   if (!this.authService.getToken()) {
    alert('Debes iniciar sesión primero.');
    this.authService.logout();
    this.router.navigate(['/login']);
    return;
  }
  this.isLoading = true;
  const cantidad = this.getCantidad(menu.MenuID);

  // Calcular el precio final con descuento si existe
  const precioBase = Number(menu.Precio);
  const porcentaje = Number(menu.PorcentajeDescuento || 0);
  const precioFinal = precioBase - (precioBase * (porcentaje / 100));
  console.log('revisar este ',menu.MenuID);
  const dto: AgregarCarritoDto = {
    menuId: menu.MenuID,
    cantidad: cantidad,
    precioUnitarioEnCarrito: 0
  };
  console.log(menu.MenuID);
  this.carritoService.agregarOActualizarItem(dto).subscribe({
    next: () => alert(`¡${cantidad} producto(s) agregado(s) al carrito!`),
    error: (err) => this.manejarError(err),
    complete: () => this.isLoading = false
  });
}



  cancelarAccion(menu: any): void {
    this.cantidades[menu.MenuID] = 1;
  }

  irAlCarrito() {
    this.router.navigate(['/carrito/ver']); 
  }

  regresarAlMenu() {
    this.router.navigate(['/menus']); 
  }

  private manejarError(err: any) {
    console.error('Error al cargar menús:', err);
    if (err.status === 401) {
      alert('Tu sesión ha expirado. Por favor, inicia sesión nuevamente.');
      this.authService.logout();
      this.router.navigate(['/login']);
    } else {
      alert('Ocurrió un error al cargar los menús.');
    }
    this.isLoading = false;
  }
}
