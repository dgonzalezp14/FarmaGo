import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';

@Injectable()
export class FacturasService {
  constructor(private prisma: PrismaService) {}

  // Obtener todas las facturas con toda la info necesaria
  async obtenerFacturas() {
    const facturas = await this.prisma.facturas.findMany({
      include: {
        detallespedidos: {  // ajustar al nombre de la relación en Prisma
          include: {
            pedidos: {
              include: {
                clientes: true
              }
            },
            menus: true
          }
        },
        metodosdepago: true
      }
    });

    if (!facturas.length) throw new NotFoundException('No hay facturas registradas.');

   return (facturas as any[]).map(factura => {
  const detallesArray = Array.isArray(factura.detallespedidos) ? factura.detallespedidos : [];
  const detalles = detallesArray.map(d => ({
    Descripcion: d.menus?.Descripcion ?? '',
    Cantidad: d.Cantidad ?? 0,
    PrecioUnitario: d.menus?.Precio ?? 0,
    SubTotal: d.SubTotal ?? 0,
    CostoEnvio: d.CostoEnvio ?? 0
  }));

      const subtotal = detalles.reduce((acc, d) => acc + d.SubTotal, 0);
      const costoEnvio = detalles.reduce((acc, d) => acc + (d.CostoEnvio || 0), 0);

      const primerDetallePedido = factura.detallespedidos?.[0];

      return {
        FacturaID: factura.FacturaID,
        FechaEmision: factura.FechaEmision,
        Cliente: {
          Nombres: primerDetallePedido?.pedidos?.clientes?.Nombres ?? null,
          Apellidos: primerDetallePedido?.pedidos?.clientes?.Apellidos ?? null,
          Correo: primerDetallePedido?.pedidos?.clientes?.Correo ?? null,
          Celular: primerDetallePedido?.pedidos?.clientes?.Celular ?? null
        },
        Pedido: {
          PedidoID: primerDetallePedido?.pedidos?.PedidoID ?? null,
          DireccionEntrega: primerDetallePedido?.pedidos?.direcionEntrega ?? null,
          Detalles: detalles,
          Total: factura.Total
        },
        MetodoDePago: factura.metodosdepago?.Descripcion ?? null,
        Totales: {
          Subtotal: subtotal,
          CostoEnvio: costoEnvio,
          TotalFinal: factura.Total
        }
      };
    });
  }

  // Obtener una factura específica
  async obtenerFacturaPorId(facturaId: number) {
    const facturas = await this.obtenerFacturas();
    const factura = facturas.find(f => f.FacturaID === facturaId);
    if (!factura) throw new NotFoundException('Factura no encontrada');
    return factura;
  }
  
}
