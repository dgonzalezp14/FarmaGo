import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { ConfirmarPedidoDto } from '../../auth/dto/pedidos/confirmarpedido.dt';
import { pedidos, detallespedidos, Prisma, carritoitem as CarritoItemModel } from '@prisma/client';

@Injectable()
export class PedidosService {
  constructor(private prisma: PrismaService) {}

  // Función simple de distancia entre dos coordenadas (Haversine)
  private calcularTiempoEstimado(lat1: number, lon1: number, lat2: number, lon2: number): string {
    const R = 6371; // km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(lat1 * Math.PI / 180) *
      Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distanciaKm = R * c;

    // Supongamos que el repartidor va a 30 km/h
    const tiempoHoras = distanciaKm / 30;
    const tiempoMinutos = Math.round(tiempoHoras * 60);
    return `${tiempoMinutos} min`;
  }

  /** CONFIRMAR PEDIDO */
  async confirmarPedido(clienteId: number, dto: ConfirmarPedidoDto): Promise<pedidos> {
    const carritoItems = await this.prisma.carritoitem.findMany({
      where: { ClienteID: clienteId },
    });

    if (carritoItems.length === 0) {
      throw new BadRequestException('No puedes confirmar un pedido con un carrito vacío.');
    }

    const costoEnvio = new Prisma.Decimal(5.0);
    const totalPedido = carritoItems.reduce((sum, item) => {
      return sum.add(item.PrecioUnitarioEnCarrito.mul(new Prisma.Decimal(item.Cantidad)));
    }, new Prisma.Decimal(0));

    return this.prisma.$transaction(async (tx) => {
      // Obtener repartidor disponible
      const repartidor = await tx.repartidor.findFirst({ where: { Activo: true } });
      if (!repartidor) throw new BadRequestException('No hay repartidores disponibles.');

      // Obtener datos del cliente
      const cliente = await tx.clientes.findUnique({ where: { ClienteID: clienteId } });
      if (!cliente) throw new NotFoundException('Cliente no encontrado.');

      // Convertir Decimal a number para cálculos
      const latCliente = cliente.LatitudDireccion_Actual?.toNumber() ?? cliente.LatitudDireccion_Default!.toNumber();
      const lngCliente = cliente.LongitudDireccion_Actual?.toNumber() ?? cliente.LongitudDireccion_Default!.toNumber();
      const latRepartidor = repartidor.LatitudDireccion_Actual?.toNumber() ?? 0;
      const lngRepartidor = repartidor.LongitudDireccion_Actual?.toNumber() ?? 0;

      // Calcular tiempo estimado de entrega
      const tiempoEstimado = this.calcularTiempoEstimado(latRepartidor, lngRepartidor, latCliente, lngCliente);

      // Crear pedido
      const nuevoPedido = await tx.pedidos.create({
        data: {
          ClienteID: clienteId,
          FechaCreacion: new Date(),
          EstadoPedido: 'PENDIENTE',
          costoEnvio,
          total: totalPedido.add(costoEnvio),
          RepartidorID: repartidor.RepartidorID,
          TiempoEstimadoEntrega: tiempoEstimado,
          direcionEntrega: `${cliente.calle}, ${cliente.colonia}, ${cliente.municipio}`,
        },
      });

      // Marcar repartidor como ocupado
      await tx.repartidor.update({
        where: { RepartidorID: repartidor.RepartidorID },
        data: { Activo: false },
      });

      // Crear detalles del pedido
      const detallesData = carritoItems.map(item => ({
        PedidoID: nuevoPedido.PedidoID,
        MenuID: item.MenuID,
        Cantidad: item.Cantidad,
        SubTotal: item.PrecioUnitarioEnCarrito.mul(new Prisma.Decimal(item.Cantidad)),
        CostoEnvio: new Prisma.Decimal(0),
      }));
      await tx.detallespedidos.createMany({ data: detallesData });

      // Limpiar carrito
      await tx.carritoitem.deleteMany({ where: { ClienteID: clienteId } });

      return nuevoPedido;
    });
  }

  async obtenerPedidosCliente(clienteId: number): Promise<pedidos[]> {
    return this.prisma.pedidos.findMany({
      where: { ClienteID: clienteId },
      orderBy: { FechaCreacion: 'desc' },
    });
  }

async obtenerDetallePedido(clienteId: number, pedidoId: number): Promise<any[]> {
  const pedido = await this.prisma.pedidos.findFirst({
    where: { PedidoID: pedidoId, ClienteID: clienteId },
  });

  if (!pedido) {
    throw new NotFoundException('Pedido no encontrado para este cliente.');
  }

  const detalles = await this.prisma.detallespedidos.findMany({
    where: { PedidoID: pedidoId },
    include: {
      menus: {
        select: {
          MenuID: true,
          Descripcion: true,
          Precio: true,
          Imagen: true,
          UbicacionID: true,
          productos: {
            select: {
              ProductoID: true,
              NombreProducto: true,
            },
          },
          ubicaciones: {
            select: {
              Municipio: true,
            },
          },
        },
      },
    },
  });

  // Convertir imagen a base64
  return detalles.map((detalle) => ({
    ...detalle,
    menus: detalle.menus
      ? {
          ...detalle.menus,
          Imagen: detalle.menus.Imagen
            ? Buffer.from(detalle.menus.Imagen).toString('base64')
            : null,
        }
      : null,
  }));
}


  async marcarPedidoRecibido(clienteId: number, pedidoId: number): Promise<pedidos> {
  return this.prisma.$transaction(async (tx) => {
    // Verificar que el pedido pertenece al cliente
    const pedido = await tx.pedidos.findFirst({
      where: { PedidoID: pedidoId, ClienteID: clienteId },
    });

    if (!pedido) {
      throw new NotFoundException('Pedido no encontrado o no pertenece a este cliente.');
    }

    // Actualizar estado del pedido
    const pedidoActualizado = await tx.pedidos.update({
      where: { PedidoID: pedidoId },
      data: { EstadoPedido: 'ENTREGADO' },
    });

    // Liberar al repartidor
    if (pedido.RepartidorID) {
      await tx.repartidor.update({
        where: { RepartidorID: pedido.RepartidorID },
        data: { Activo: true }, // 🔓 disponible de nuevo
      });
    }

    return pedidoActualizado;
  });
}



}
