import { Controller, Get, Param, Patch, UseGuards } from '@nestjs/common';
import { PedidosService } from './pedidos.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { ClienteID } from '../../auth/decorators/cliente-id.decorator';

@Controller('pedidos')
@UseGuards(JwtAuthGuard) 
export class PedidosController {
  constructor(private readonly pedidosService: PedidosService) {}

  
  @Get('/historial')
  async obtenerHistorial(@ClienteID() clienteId: number) {
    const pedidos = await this.pedidosService.obtenerPedidosCliente(clienteId);
    return { mensaje: 'Listado de historial de pedidos', pedidos };
  }

  
  @Get('/lista/:pedidoId')
  async obtenerDetallePedido(
    @Param('pedidoId') pedidoId: string,
    @ClienteID() clienteId: number
  ) {
    const id = parseInt(pedidoId, 10);
    const detalle = await this.pedidosService.obtenerDetallePedido(clienteId, id);
    return { mensaje: `Detalles del pedido ID: ${id}`, detalle };
  }

  @Patch('/recibido/:pedidoId')
  async marcarPedidoComoRecibido(
    @Param('pedidoId') pedidoId: string,
    @ClienteID() clienteId: number
  ) {
    const id = parseInt(pedidoId, 10);
    const pedidoActualizado = await this.pedidosService.marcarPedidoRecibido(clienteId, id);
    return { mensaje: 'Pedido recibido con éxito. Repartidor liberado.', pedido: pedidoActualizado };
  }
}
