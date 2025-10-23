import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MenuItem } from '../../features/auth/services/menu.dashboard.service';
import { CarritoService, AgregarCarritoDto } from '../../features/auth/services/carrito.service';
import { AuthService } from '../../features/auth/services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-menu-detalle-modal',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatDialogModule
  ],
  template: `
    <h2 mat-dialog-title>{{ data.productos?.NombreProducto }}</h2>
    <mat-dialog-content>
      <img *ngIf="data.Imagen" [src]="data.Imagen" alt="{{ data.productos?.NombreProducto }}" class="menu-img"/>
      <p>{{ data.Descripcion }}</p>

      <!-- 🔹 Información de precios -->
      <p><strong>Precio original:</strong> Q{{ data.Precio }}</p>
      <p *ngIf="data.PorcentajeDescuento && data.PorcentajeDescuento > 0">
        <strong>Descuento:</strong> {{ data.PorcentajeDescuento }}%
      </p>
      <p>
        <strong>Precio final:</strong> 
        Q{{ calcularPrecioFinal(data.Precio, data.PorcentajeDescuento) | number:'1.2-2' }}
      </p>
      <!-- 🔹 Fin de información de precios -->

      <p><strong>Ubicación:</strong> {{ data.ubicaciones?.Municipio }}</p>

      <div class="cantidad-selector">
        <button mat-icon-button color="accent" (click)="cambiarCantidad(-1)" [disabled]="cantidad <= 1">
          <mat-icon>remove</mat-icon>
        </button>
        <input type="number" [value]="cantidad" readonly>
        <button mat-icon-button color="accent" (click)="cambiarCantidad(1)">
          <mat-icon>add</mat-icon>
        </button>
      </div>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button color="warn" (click)="cerrar()">Cerrar</button>
      <button mat-raised-button color="primary" (click)="agregarAlCarrito()" [disabled]="isLoading">
        Agregar al carrito
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    .menu-img { width: 100%; border-radius: 8px; margin-bottom: 16px; }
    .cantidad-selector { display: flex; align-items: center; gap: 8px; margin: 12px 0; }
    input { width: 50px; text-align: center; }
  `]
})
export class MenuDetalleModalComponent {
  cantidad: number = 1;
  isLoading: boolean = false;

  constructor(
    public dialogRef: MatDialogRef<MenuDetalleModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: MenuItem,
    private carritoService: CarritoService,
    private authService: AuthService,
    private router: Router
  ) {}

  cambiarCantidad(delta: number) {
    this.cantidad = Math.max(1, this.cantidad + delta);
  }

  cerrar() {
    this.dialogRef.close();
  }

  calcularPrecioFinal(precio: number, descuento?: number): number {
    const desc = descuento ?? 0;
    return precio * (1 - desc / 100);
  }

agregarAlCarrito() {
  if (!this.authService.getToken()) {
    alert('Debes iniciar sesión primero.');
    this.authService.logout();
    this.router.navigate(['/login']);
    return;
  }

  this.isLoading = true;
//obtenemos el producto 
  const producto: any = this.data.productos ? this.data.productos : this.data;

  // enviamos los datos necesarios
  const dto: AgregarCarritoDto = {
    menuId: this.data.MenuID,
    cantidad: this.cantidad,
    precioUnitarioEnCarrito: 0 
  };

  this.carritoService.agregarOActualizarItem(dto).subscribe({
    next: () => {
      alert(`¡${this.cantidad} x ${producto.NombreProducto || 'producto'} agregado al carrito!`);
    },
    error: err => {
      console.error(err);
      alert('Error al agregar al carrito'+ err);
    },
    complete: () => {
      this.isLoading = false;
    }
  });
}


}
