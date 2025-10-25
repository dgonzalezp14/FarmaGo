import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSidenavModule } from '@angular/material/sidenav';
import { SidebarComponent } from '../../shared/sidebar/sidebar.component';
import { AppHeaderComponent } from '../../shared/header/header.component';
import { BottomNavComponent } from '../../shared/bottomnav/bottom-nav.component';
import { FacturasService, Factura, DetalleFactura } from '../auth/services/factura.service';

@Component({
  selector: 'app-facturas',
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
  templateUrl: './factura.component.html',
  styleUrls: ['./factura.component.css']
})
export class FacturasComponent implements OnInit {

  facturas: Factura[] = [];
  facturaSeleccionada: Factura | null = null;
  detallesFactura: DetalleFactura[] = [];
  cargandoInicial = true;
  cargandoDetalles = false;

  constructor(private facturasService: FacturasService) {}

  ngOnInit(): void {
    this.cargarFacturas();
  }

  cargarFacturas(): void {
    this.cargandoInicial = true;
    this.facturasService.obtenerFacturasCliente().subscribe({
      next: (data: any) => {
        this.facturas = Array.isArray(data) ? data : [data];
        this.cargandoInicial = false;
      },
      error: (err) => {
        console.error('Error cargando facturas:', err);
        this.facturas = [];
        this.cargandoInicial = false;
      }
    });
  }

  verDetalles(factura: Factura): void {
    this.facturaSeleccionada = factura;
    this.cargandoDetalles = true;

    this.facturasService.obtenerDetalleFactura(factura.DetallePedidoID).subscribe({
      next: (data: any) => {
        this.detallesFactura = Array.isArray(data) ? data : [data];
        this.cargandoDetalles = false;
      },
      error: (err) => {
        console.error('Error cargando detalles de la factura:', err);
        this.detallesFactura = [];
        this.cargandoDetalles = false;
      }
    });
  }

  cerrarDetalles(): void {
    this.facturaSeleccionada = null;
    this.detallesFactura = [];
    this.cargandoDetalles = false;
  }

  imprimirFactura(): void {
    const contenido = document.getElementById('factura-detalle');
    if (contenido) {
      const ventana = window.open('', '_blank');
      if (ventana) {
        ventana.document.write('<html><head><title>Factura</title></head><body>');
        ventana.document.write('<h2>Factura</h2>');
        ventana.document.write(contenido.innerHTML);
        ventana.document.write('</body></html>');
        ventana.document.close();
        ventana.print();
      }
    }
  }

  calcularSubtotal(): number {
    return this.detallesFactura.reduce((acc, item) => acc + item.SubTotal, 0);
  }

  obtenerCostoEnvio(): number {
    return this.detallesFactura.length > 0 ? this.detallesFactura[0].CostoEnvio : 0;
  }
}
