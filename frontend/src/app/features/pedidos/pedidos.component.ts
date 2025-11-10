import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSidenavModule } from '@angular/material/sidenav';
import { PedidosService, Pedido, DetallePedido } from '../auth/services/pedidos.service';
import { SidebarComponent } from '../../shared/sidebar/sidebar.component';
import { AppHeaderComponent } from '../../shared/header/header.component';
import { BottomNavComponent } from '../../shared/bottomnav/bottom-nav.component';
import { ConfirmacionPedidoComponent } from '../modalconfirm/confirmacion.component';
import { MatDialog } from '@angular/material/dialog';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { AuthService } from '../auth/services/auth.service';

@Component({
  selector: 'app-pedidos',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatSidenavModule,
    SidebarComponent,
    AppHeaderComponent,
    BottomNavComponent,
    DatePipe,
    HttpClientModule,
    
  ],
  templateUrl: './pedidos.component.html',
  styleUrls: ['./pedidos.component.css']
})
export class PedidosComponent implements OnInit {

  pedidos: Pedido[] = [];
  pedidoSeleccionadoId: number | null = null;
  pedidoSeleccionadoEstado: string = ''; // NUEVO: estado del pedido
  detallesPedido: DetallePedido[] = [];
  cargandoInicial: boolean = true; 
  cargandoDetalles: boolean = false;

  constructor(private pedidosService: PedidosService , private dialog: MatDialog, private http: HttpClient) {}

  ngOnInit(): void {
    this.cargarPedidos();
  }

  cargarPedidos(): void {
    this.cargandoInicial = true;
    this.pedidosService.obtenerPedidosCliente().subscribe({
      next: (data: any) => {
        const pedidosArray = data && data.pedidos ? data.pedidos : data;
        this.pedidos = Array.isArray(pedidosArray) ? pedidosArray : pedidosArray ? [pedidosArray] : [];
        this.cargandoInicial = false;
      },
      error: (err) => {
        console.error('Error cargando pedidos:', err);
        this.pedidos = [];
        this.cargandoInicial = false;
      }
    });
  }

verDetalles(pedidoId: number): void {
  this.pedidoSeleccionadoId = pedidoId;
  this.cargandoDetalles = true;

  this.pedidosService.obtenerDetallePedido(pedidoId).subscribe({
    next: (data: any) => {
      const detallesArray = data && data.detalle ? data.detalle : data;
      this.detallesPedido = Array.isArray(detallesArray) ? detallesArray : detallesArray ? [detallesArray] : [];

      // Aquí asignamos el estado real del pedido
      const pedido = this.pedidos.find(p => p.PedidoID === pedidoId);
      this.pedidoSeleccionadoEstado = pedido?.EstadoPedido || 'PENDIENTE';

      this.cargandoDetalles = false;
    },
    error: (err) => {
      console.error('Error cargando detalles:', err);
      this.detallesPedido = [];
      this.cargandoDetalles = false;
    }
  });
}


  cerrarDetalles(): void {
    this.pedidoSeleccionadoId = null;
    this.detallesPedido = [];
    this.pedidoSeleccionadoEstado = '';
    this.cargandoDetalles = false;
  }

  /*marcar pedido como recibido
  pedidoRecibido(pedidoId: number | null): void {
    if (!pedidoId) return;

    this.pedidosService.marcarPedidoRecibido(pedidoId).subscribe({
      next: (resp: any) => {
        alert('Pedido recibido y repartidor liberado.');
        this.cargarPedidos();        // refresca la lista de pedidos
        this.cerrarDetalles();       // cierra el overlay
      },
      error: (err) => {
       // console.error('Error al marcar pedido como recibido:', err);
        alert('Ocurrió un error al marcar el pedido como recibido.');
      }
    });
  }
*/
pedidoRecibido(pedidoId: number | null): void {
  if (!pedidoId) return;

  const dialogRef = this.dialog.open(ConfirmacionPedidoComponent, { width: '300px' });

  dialogRef.afterClosed().subscribe((confirmado: boolean) => {
    if (!confirmado) return;

 this.pedidosService.marcarPedidoRecibido(pedidoId).subscribe({
  next: () => {
    // Actualizamos el estado del pedido en memoria
    const pedido = this.pedidos.find(p => p.PedidoID === pedidoId);
    if (pedido) {
      pedido.EstadoPedido = 'ENTREGADO';
    }

    this.pedidoSeleccionadoEstado = 'ENTREGADO';
    this.cerrarDetalles(); // opcional, si quieres cerrar modal
  },
  error: () => {
    alert('Ocurrió un error al marcar el pedido como recibido.');
  }
});

  });
}

imprimirFactura(pedidoId: number): void {
  // Obtener el token del AuthService o directamente de localStorage
  const token = localStorage.getItem('jwt_token'); 

  if (!token) {
    console.error('No se encontró el token, debe iniciar sesión');
    return;
  }

  this.http.get(`http://guateplast-challenge-mrkzzcndvj.dynamic-m.com:5009/facturas/detalle/${pedidoId}`, {
    headers: { Authorization: `Bearer ${token}` }, 
    responseType: 'blob' 
  }).subscribe({
    next: (blob) => {
      // Crear un URL temporal y abrirlo en una nueva pestaña
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `factura_${pedidoId}.pdf`; // opcional, nombre del archivo
      a.click();
      window.URL.revokeObjectURL(url); // liberar memoria
    },
    error: (err) => {
      console.error('Error al generar PDF:', err);
    }
  });
}

}
