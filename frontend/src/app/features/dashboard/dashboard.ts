import { Component, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatCardModule } from '@angular/material/card';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatButtonModule } from '@angular/material/button';
import { MatListModule } from '@angular/material/list';
import { Router } from '@angular/router';
import { SidebarComponent } from "../../shared/sidebar/sidebar.component";
import { MatSidenav } from '@angular/material/sidenav';
import { BottomNavComponent } from '../../shared/bottomnav/bottom-nav.component';
import { AppHeaderComponent } from '../../shared/header/header.component';
import { HttpClientModule } from '@angular/common/http';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MenuDashboardService, MenuItem, DescuentoItem } from '../auth/services/menu.dashboard.service';
import { MenuDetalleModalComponent } from '../../shared/modalcard/menudetalle.modal.component';
import { MatDialog } from '@angular/material/dialog';
@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatToolbarModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatGridListModule,
    MatCardModule,
    MatSidenavModule,
    MatButtonModule,
    MatListModule,
    HttpClientModule,
    MatProgressSpinnerModule,
    SidebarComponent,
    BottomNavComponent,
    AppHeaderComponent,
  ]
})
export class Dashboard implements OnInit, OnDestroy {
  searchTerm: string = '';
  @ViewChild('drawer') drawer!: MatSidenav;

  categories = [
    { name: 'Snacks', icon: 'local_dining' },
    { name: 'Bebidas', icon: 'local_cafe' },
    { name: 'Postres', icon: 'cake' },
    { name: 'Sushi', icon: 'ramen_dining' },
    { name: 'Pizzas', icon: 'local_pizza' },
  ];

  public masVendidos: MenuItem[] = [];
  public descuentos: DescuentoItem[] = [];
  public recomendaciones: MenuItem[] = [];
  public loadingData: boolean = true;

  // Propiedades nuevas para el carrusel
  currentIndex: number = 0;
  intervalId: any;

  constructor(
    private router: Router,
    private menuDashboardService: MenuDashboardService,
    private dialog: MatDialog
  ) { }

  ngOnInit(): void {
    this.cargarDatosDashboard();
  }

  ngOnDestroy(): void {
    //  Detener el carrusel al salir del componente
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
  }

  cargarDatosDashboard(): void {
    this.loadingData = true;

    this.menuDashboardService.obtenerMasVendidos().subscribe({
      next: data => {
        this.masVendidos = data;
        this.checkAllLoaded();
      },
      error: err => {
        console.error('Error al cargar Más Vendidos:', err);
        this.checkAllLoaded();
      }
    });

    this.menuDashboardService.obtenerDescuentos().subscribe({
      next: data => {
        this.descuentos = data;
        this.checkAllLoaded();
        //  Iniciar el carrusel después de cargar descuentos
        this.startCarousel();
      },
      error: err => {
        console.error('Error al cargar Descuentos:', err);
        this.checkAllLoaded();
      }
    });

    this.menuDashboardService.obtenerRecomendaciones().subscribe({
      next: data => {
        this.recomendaciones = data;
        this.checkAllLoaded();
      },
      error: err => {
        console.error('Error al cargar Recomendaciones:', err);
        this.checkAllLoaded();
      }
    });
  }

  checkAllLoaded(): void {
    if (this.masVendidos.length > 0 || this.descuentos.length > 0 || this.recomendaciones.length > 0) {
      this.loadingData = false;
    }
  }

  //  Método del carrusel automático
  startCarousel(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
    this.intervalId = setInterval(() => {
      if (this.descuentos.length > 0) {
        this.currentIndex = (this.currentIndex + 1) % this.descuentos.length;
      }
    }, 2000);
  }

  goToCategory(categoriaId: number) {
    this.router.navigate(['/menu', categoriaId]);
  }

  irAlCarrito() {
    this.router.navigate(['/carrito/ver']);
  }

  masVendidoss() {
    this.router.navigate(['/menus/mas-vendidos']);
  }

  // redirigir al detalle del menú al hacer click en una card
  abrirMenuModal(item: MenuItem) {
  this.dialog.open(MenuDetalleModalComponent, {
    width: '400px',
    data: item  
  });
}
}
