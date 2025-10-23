import { Controller, Post, Body, Req, Get, HttpCode, HttpStatus, Delete, Param, ParseIntPipe, UseGuards } from '@nestjs/common';
import { AgregarCarritoDto } from '../../auth/dto/pedidos/agregarcarrito.dt';
import { ConfirmarPedidoDto } from '../../auth/dto/pedidos/confirmarpedido.dt';
import { CarritoService } from './carrito.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard'; 
import { ClienteID } from '../../auth/decorators/cliente-id.decorator';

@Controller('carrito') 
// Proteger todas las rutas con el token
// se utiliza el docorador personalizado de cliente-id.decortors.ts
@UseGuards(JwtAuthGuard) 
export class CarritoController {

    constructor(private readonly carritoService: CarritoService) {}

    @Post('items')
    @HttpCode(HttpStatus.OK) 
     async agregarOActualizar(
        @ClienteID() clienteId: number, 
        @Body() dto: AgregarCarritoDto 
    ) {
        console.log(ClienteID);
        return this.carritoService.agregarOActualizarCarrito(clienteId, dto);
    }
   
    @Get('ver/:clienteId')
     async obtenerCarrito(@ClienteID() clienteId: number) { 
        return this.carritoService.obtenerCarrito(clienteId);
    }
    
  @Delete('items/:itemId')
   @HttpCode(HttpStatus.NO_CONTENT) 
    async eliminarItem(
        @ClienteID() clienteId: number, 

        @Param('itemId', ParseIntPipe) itemId: number 
    ) {
        await this.carritoService.eliminarItem(clienteId, itemId);
}

    @Post('confirmar')
    @HttpCode(HttpStatus.CREATED) 
    async confirmarPedido(
        @ClienteID() clienteId: number, 
        @Body() dto: ConfirmarPedidoDto
    ) {
        const pedidoConfirmado = await this.carritoService.confirmarPedido(
            clienteId, 
            dto
        );
        
        return { 
            mensaje: 'Pedido confirmado exitosamente.',
            pedidoId: pedidoConfirmado.PedidoID 
        };
    }
}