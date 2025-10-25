import { Controller, Get, Patch, Body, UseGuards } from '@nestjs/common';
import { UsuariosService } from './usuarios.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { ClienteID } from '../../auth/decorators/cliente-id.decorator';
import { UpdateClienteDto } from '../../auth/dto/cliente/actualizar-cliente.dto';

@Controller('perfil')
@UseGuards(JwtAuthGuard)
export class UsuariosController {
  constructor(private readonly usuariosService: UsuariosService) {}

  @Get()
  async obtenerPerfil(@ClienteID() clienteId: number) {
    const cliente = await this.usuariosService.obtenerPerfil(clienteId);
    return { mensaje: 'Perfil del cliente', cliente };
  }

  @Patch()
  async actualizarPerfil(
    @ClienteID() clienteId: number,
    @Body() dto: UpdateClienteDto
  ) {
    const clienteActualizado = await this.usuariosService.actualizarPerfil(clienteId, dto);
    return { mensaje: 'Perfil actualizado correctamente', cliente: clienteActualizado };
  }
}
