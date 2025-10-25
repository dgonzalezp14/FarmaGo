import { Controller, Get, Patch, Body, UseGuards, BadRequestException } from '@nestjs/common';
import { UsuariosService } from './usuarios.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { ClienteID } from '../../auth/decorators/cliente-id.decorator';
import { UpdateClienteDto } from '../../auth/dto/cliente/actualizar-cliente.dto';

@Controller('perfil')
@UseGuards(JwtAuthGuard)
export class UsuariosController {
  constructor(private readonly usuariosService: UsuariosService) {}

  // Obtener perfil
  @Get()
  async obtenerPerfil(@ClienteID() clienteId: number) {
    const cliente = await this.usuariosService.obtenerPerfil(clienteId);
    return { mensaje: 'Perfil del cliente', cliente };
  }

  // Actualizar perfil general
  @Patch()
  async actualizarPerfil(
    @ClienteID() clienteId: number,
    @Body() dto: UpdateClienteDto
  ) {
    const clienteActualizado = await this.usuariosService.actualizarPerfil(clienteId, dto);
    return { mensaje: 'Perfil actualizado correctamente', cliente: clienteActualizado };
  }

  // Cambiar contraseña
  @Patch('contrasena')
  async cambiarContrasena(
    @ClienteID() clienteId: number,
    @Body() body: { actual: string; nueva: string; repetir: string }
  ) {
    const { actual, nueva, repetir } = body;

    if (nueva !== repetir) {
      throw new BadRequestException('La nueva contraseña no coincide.');
    }

    const resultado = await this.usuariosService.cambiarContrasena(clienteId, actual, nueva);
    return resultado;
  }
}
