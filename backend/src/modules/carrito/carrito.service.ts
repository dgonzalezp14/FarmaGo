import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { AgregarCarritoDto } from '../../auth/dto/pedidos/agregarcarrito.dt';
import { ConfirmarPedidoDto } from '../../auth/dto/pedidos/confirmarpedido.dt';
import {
  pedidos,
  Prisma,
  carritoitem as CarritoItemModel,
} from '@prisma/client';

@Injectable()
export class CarritoService {
  constructor(private prisma: PrismaService) {}

  /**
   * Agrega o actualiza un ítem en el carrito aplicando descuento
   */
  public async agregarOActualizarCarrito(
    clienteId: number,
    dto: AgregarCarritoDto,
  ): Promise<CarritoItemModel> {
    // Obtener menú con precio y descuento
    const itemMenu = await this.prisma.menus.findUnique({
      where: { MenuID: dto.menuId },
      select: { Precio: true, Descripcion: true, PorcentajeDescuento: true },
    });

    if (!itemMenu || itemMenu.Precio === null) {
      throw new NotFoundException(
        `Ítem de menú con ID ${dto.menuId} no encontrado o sin precio definido.`,
      );
    }

    const precioOriginal = new Prisma.Decimal(itemMenu.Precio);
    const descuento = new Prisma.Decimal(itemMenu.PorcentajeDescuento ?? 0);

    // Calcular precio con descuento
    const precioConDescuento = precioOriginal.mul(
      new Prisma.Decimal(1).sub(descuento.div(new Prisma.Decimal(100))),
    );

    const descripcion = itemMenu.Descripcion ?? '';

    // Verificar si el ítem ya existe en el carrito
    const itemExistente = await this.prisma.carritoitem.findFirst({
      where: {
        ClienteID: clienteId,
        MenuID: dto.menuId,
      },
    });

    if (itemExistente) {
      // Actualizar cantidad y precio (en caso de cambio de descuento)
      return this.prisma.carritoitem.update({
        where: { CarritoItemID: itemExistente.CarritoItemID },
        data: {
          Cantidad: itemExistente.Cantidad + dto.cantidad,
          PrecioUnitarioEnCarrito: precioConDescuento,
        },
      });
    } else {
      // Crear nuevo ítem en carrito
      return this.prisma.carritoitem.create({
        data: {
          ClienteID: clienteId,
          MenuID: dto.menuId,
          Cantidad: dto.cantidad,
          Descripcion: descripcion,
          PrecioUnitarioEnCarrito: precioConDescuento,
        },
      });
    }
  }

  /**
   * Obtener el carrito de un cliente incluyendo precio con descuento
   */
  public async obtenerCarrito(clienteId: number) {
    const carrito = await this.prisma.carritoitem.findMany({
      where: { ClienteID: clienteId },
      include: {
        menus: {
          select: {
            MenuID: true,
            Descripcion: true,
            Precio: true,
            PorcentajeDescuento: true,
            Imagen: true,
          },
        },
      },
    });

    // Convertir Buffer a Base64
    return carrito.map((item) => ({
      ...item,
      menus: {
        ...item.menus,
        Imagen: item.menus.Imagen
          ? Buffer.from(item.menus.Imagen).toString('base64')
          : null,
      },
    }));
  }

  /**
   * Eliminar ítem del carrito
   */
  public async eliminarItem(clienteId: number, carritoItemId: number): Promise<void> {
    const deleteResult = await this.prisma.carritoitem.deleteMany({
      where: {
        ClienteID: clienteId,
        CarritoItemID: carritoItemId,
      },
    });

    if (deleteResult.count === 0) {
      throw new NotFoundException(
        `Ítem con ID ${carritoItemId} no encontrado en tu carrito.`,
      );
    }
  }

  /**
   * Confirmar pedido del carrito
   */
  public async confirmarPedido(clienteId: number, dto: ConfirmarPedidoDto): Promise<pedidos> {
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
      // Repartidor disponible
      const repartidor = await tx.repartidor.findFirst({ where: { Activo: true } });
      if (!repartidor) throw new BadRequestException('No hay repartidores disponibles.');

      // Datos del cliente
      const cliente = await tx.clientes.findUnique({ where: { ClienteID: clienteId } });
      if (!cliente) throw new NotFoundException('Cliente no encontrado.');

      const latCliente = cliente.LatitudDireccion_Actual?.toNumber() ?? cliente.LatitudDireccion_Default!.toNumber();
      const lngCliente = cliente.LongitudDireccion_Actual?.toNumber() ?? cliente.LongitudDireccion_Default!.toNumber();
      const latRepartidor = repartidor.LatitudDireccion_Actual?.toNumber() ?? 0;
      const lngRepartidor = repartidor.LongitudDireccion_Actual?.toNumber() ?? 0;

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

    const tiempoHoras = distanciaKm / 30; // repartidor a 30 km/h
    const tiempoMinutos = Math.round(tiempoHoras * 60);
    return `${tiempoMinutos} min`;
  }
}
