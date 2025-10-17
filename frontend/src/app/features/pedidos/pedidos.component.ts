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
    DatePipe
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

  constructor(private pedidosService: PedidosService) {}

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
        console.log('esto viene en la respuesta del backend',data); 
        const detallesArray = data && data.detalle ? data.detalle : data;
        this.detallesPedido = Array.isArray(detallesArray) ? detallesArray : detallesArray ? [detallesArray] : [];

        // Guardar el estado del pedido para controlar el botón
        if (this.detallesPedido.length > 0) {
        //  this.pedidoSeleccionadoEstado = this.detallesPedido[0].| '';
        }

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

  // marcar pedido como recibido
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

}
