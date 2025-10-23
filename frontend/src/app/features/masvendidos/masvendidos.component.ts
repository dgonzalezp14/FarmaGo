import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSidenavModule } from '@angular/material/sidenav';
import { Router } from '@angular/router';
import { MenuDashboardService, MenuItem, DescuentoItem } from '../auth/services/menu.dashboard.service';
import { SidebarComponent } from '../../shared/sidebar/sidebar.component';
import { BottomNavComponent } from '../../shared/bottomnav/bottom-nav.component';
import { AppHeaderComponent } from '../../shared/header/header.component';
import { CarritoService, AgregarCarritoDto } from '../auth/services/carrito.service';

@Component({
  selector: 'app-mas-vendidos-page',
  templateUrl: './masvendidos.component.html',
  styleUrls: ['./masvendidos.component.css'],
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatToolbarModule,
    MatProgressSpinnerModule,
    MatSidenavModule,
    DecimalPipe,
    SidebarComponent,
    BottomNavComponent,
    AppHeaderComponent
  ]
})
export class MasVendidosPageComponent implements OnInit, OnDestroy {

  public menus: MenuItem[] = [];
  public descuentos: DescuentoItem[] = [];
  public loadingData: boolean = true;
  public isLoading: boolean = false;
  public cantidades: Map<number, number> = new Map();
  public currentIndex: number = 0;
  private intervalId: any;

  constructor(
    private menuDashboardService: MenuDashboardService,
    private carritoService: CarritoService,
    public router: Router
  ) {}

  ngOnInit(): void {
    this.cargarMasVendidosCompletos();
    this.cargarDescuentos();
  }

  ngOnDestroy(): void {
    if (this.intervalId) clearInterval(this.intervalId);
  }

  cargarMasVendidosCompletos(): void {
    this.loadingData = true;
    this.menuDashboardService.obtenerMasVendidos().subscribe({
      next: (data: MenuItem[]) => {
        data.forEach(menu => this.cantidades.set(menu.MenuID, 1));
        this.menus = data;
        this.loadingData = false;
      },
      error: (err) => {
        console.error(err);
        this.loadingData = false;
      }
    });
  }

  cargarDescuentos(): void {
    this.loadingData = true;
    this.menuDashboardService.obtenerDescuentos().subscribe({
      next: (data: DescuentoItem[]) => {
        this.descuentos = data;
        this.loadingData = false;
        if (this.descuentos.length > 0) this.iniciarCarrusel();
      },
      error: (err) => {
        console.error(err);
        this.loadingData = false;
      }
    });
  }

  iniciarCarrusel(): void {
    if (this.intervalId) clearInterval(this.intervalId);
    this.intervalId = setInterval(() => {
      if (this.descuentos.length > 0) this.currentIndex = (this.currentIndex + 1) % this.descuentos.length;
    }, 2000);
  }

  getCantidad(menuId: number): number {
    return this.cantidades.get(menuId) || 1;
  }

  cambiarCantidad(menuId: number, delta: number): void {
    const current = this.getCantidad(menuId);
    const newQuantity = current + delta;
    if (newQuantity >= 1 && newQuantity <= 99) this.cantidades.set(menuId, newQuantity);
  }

  agregarAlCarrito(menu: MenuItem | DescuentoItem): void {
    const cantidad = this.getCantidad(menu.MenuID);

    const precioOriginal = menu.Precio;
    const descuento = ('PorcentajeDescuento' in menu ? menu.PorcentajeDescuento ?? 0 : 0);
    const precioFinal = precioOriginal * (1 - descuento / 100);

    const dto: AgregarCarritoDto = {
      menuId: menu.MenuID,
      cantidad,
      precioUnitarioEnCarrito: precioFinal
    };

    this.isLoading = true;
    this.carritoService.agregarOActualizarItem(dto).subscribe({
      next: () => alert(`¡${cantidad} Agregado al carrito !`),
      error: (err) => this.manejarError(err),
      complete: () => this.isLoading = false
    });
  }

  cancelarAccion(menu: MenuItem): void {
    this.cantidades.set(menu.MenuID, 1);
  }

  private manejarError(err: any) {
    console.error(err);
    alert('Ocurrió un error. Intenta nuevamente.');
    this.isLoading = false;
  }
}
