import { Component, OnInit, ViewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { FormsModule } from '@angular/forms'; 
import { MatCardModule } from '@angular/material/card'; 
import { MatGridListModule } from '@angular/material/grid-list';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenav, MatSidenavModule } from '@angular/material/sidenav';
import { MatButtonModule } from '@angular/material/button';
import { MatListModule } from '@angular/material/list';
import { MatInputModule } from '@angular/material/input'; 
import { Router } from '@angular/router';
import { AuthService } from '../auth/services/auth.service';
import { SidebarComponent } from '../../shared/sidebar/sidebar.component';
import { BottomNavComponent } from '../../shared/bottomnav/bottom-nav.component';
import { AppHeaderComponent } from '../../shared/header/header.component';

interface Menu {
  Nombre: string;
  Precio: number;
  Imagen?: string;
}

interface CarritoItem {
  CarritoItemID: number;
  Cantidad: number;
  Descripcion: String; 
  PrecioUnitarioEnCarrito: number;
  menus: Menu;
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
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
    BottomNavComponent,
    AppHeaderComponent,
  ],
  templateUrl: './carrito.component.html',
  styleUrls: ['./carrito.component.css'],
})
export class CarritoComponent implements OnInit {
  descripcion : String = ''; 
  carrito: CarritoItem[] = [];
  total: number = 0;
  cargando: boolean = true;
  clienteId: number | null = null;
  apiUrl = 'http://guateplast-challenge-mrkzzcndvj.dynamic-m.com:5009/carrito'; 
  @ViewChild('drawer') drawer!: MatSidenav;

  constructor(private http: HttpClient, private router: Router, private authService: AuthService) {}

  ngOnInit(): void {
    const id = this.obtenerClienteId();
    if (!id) {
      alert('Usuario no autenticado, inicia sesión nuevamente.');
      this.authService.logout();
      this.router.navigate(['/login']);
      return;
    }
    this.clienteId = id;
    this.obtenerCarrito();
  }

  //  Extraer clienteId del token JWT 
  private obtenerClienteId(): number | null {
  const token = this.authService.getToken();
  if (!token) return null;

  try {
    const payloadBase64 = token.split('.')[1];
    const payload = JSON.parse(atob(payloadBase64));
    // Tomar ClienteID del JWT
    return payload.ClienteID || null;
  } catch (err) {
    console.error('Token inválido', err);
    return null;
  }
}

  //  Headers con token
  private obtenerHeaders() {
    const token = this.authService.getToken();
    return {
      headers: new HttpHeaders({
        Authorization: `Bearer ${token}`,
      }),
    };
  }

  // Obtener carrito 
  obtenerCarrito() {
    if (!this.clienteId) return;
    this.cargando = true;
    this.http
      .get<CarritoItem[]>(`${this.apiUrl}/ver/${this.clienteId}`, this.obtenerHeaders())
      .subscribe({
        next: (data) => {
          this.carrito = data;
          this.calcularTotal();
          this.cargando = false;
        },
        error: (err) => {
          console.error('Error al cargar el carrito:', err);
          if (err.status === 401) {
            alert('Tu sesión ha expirado. Por favor, inicia sesión nuevamente.');
            this.authService.logout();
            this.router.navigate(['/login']);
          }
          this.cargando = false;
        },
      });
  }

  //  Eliminar item del carrito 
  eliminarItem(itemId: number) {
    if (!confirm('¿Deseas eliminar este producto del carrito?')) return;

    this.http
      .delete(`${this.apiUrl}/items/${itemId}`, this.obtenerHeaders())
      .subscribe({
        next: () => {
          this.carrito = this.carrito.filter(i => i.CarritoItemID !== itemId);
          this.calcularTotal();
        },
        error: (err) => {
          console.error('Error al eliminar item:', err);
          if (err.status === 401) {
            alert('Tu sesión ha expirado. Por favor, inicia sesión nuevamente.');
            this.authService.logout();
            this.router.navigate(['/login']);
          }
        },
      });
  }

  //  Confirmar pedido 
  confirmarPedido() {
    if (this.carrito.length === 0) {
      alert('Tu carrito está vacío.');
      return;
    }

    this.http
      .post(`${this.apiUrl}/confirmar`, {}, this.obtenerHeaders())
      .subscribe({
        next: () => {
          alert('Pedido confirmado con éxito 🎉');
          this.carrito = [];
          this.total = 0;
          this.router.navigate(['/carrito/ver']);
        },
        error: (err) => {
          console.error('Error al confirmar el pedido:', err);
          if (err.status === 401) {
            alert('Tu sesión ha expirado. Por favor, inicia sesión nuevamente.');
            this.authService.logout();
            this.router.navigate(['/login']);
          } else {
            alert('Hubo un error al confirmar el pedido, no hay repartidores disponibles');
          }
        },
      });
  }

  calcularTotal() {
    this.total = this.carrito.reduce(
      (sum, item) => sum + item.Cantidad * item.PrecioUnitarioEnCarrito,
      0
    );
  }

  // Navegación
  irAlCarrito(){
    this.router.navigate(['/carrito/ver']);
  }

  regresarAlMenu(){
    this.router.navigate(['/dashboard']); 
  }
}
