import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { FacturasService } from './factura.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { ClienteID } from '../../auth/decorators/cliente-id.decorator';

@Controller('facturas')
@UseGuards(JwtAuthGuard)
export class FacturasController {
  constructor(private readonly facturasService: FacturasService) {}

  /** Obtener todas las facturas del cliente */
  @Get()
  async obtenerFacturas(@ClienteID() clienteId: number) {
    const facturas = await this.facturasService.obtenerFacturas();
    return { mensaje: 'Facturas del cliente', facturas };
  }

  /** Obtener detalles de una factura */
  @Get('detalle/:detallePedidoId')
  async obtenerDetalleFactura(@Param('detallePedidoId') detallePedidoId: number) {
    const detalles = await this.facturasService.obtenerFacturas();
    return { mensaje: 'Detalles de la factura', detalle: detalles };
  }
}
