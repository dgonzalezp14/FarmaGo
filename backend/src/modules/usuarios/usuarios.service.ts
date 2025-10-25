import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { UpdateClienteDto } from '../../auth/dto/cliente/actualizar-cliente.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsuariosService {
  constructor(private prisma: PrismaService) {}

  // Obtener perfil
  async obtenerPerfil(clienteId: number) {
    const cliente = await this.prisma.clientes.findUnique({
      where: { ClienteID: clienteId },
    });
    console.log(cliente);
    if (!cliente) throw new NotFoundException('Cliente no encontrado.');
    return cliente;
  }

  // Actualizar perfil general (sin contraseña)
  async actualizarPerfil(clienteId: number, dto: UpdateClienteDto) {
    const cliente = await this.prisma.clientes.findUnique({
      where: { ClienteID: clienteId },
    });

    if (!cliente) throw new NotFoundException('Cliente no encontrado.');

    // Si actualiza contraseña aquí, opcionalmente se puede ignorar ya que tendremos endpoint separado
    if (dto.Contrasena) {
      const salt = await bcrypt.genSalt();
      dto.Contrasena = await bcrypt.hash(dto.Contrasena, salt);
    }

    return this.prisma.clientes.update({
      where: { ClienteID: clienteId },
      data: dto,
    });
  }

  // NUEVO: cambiar contraseña
  async cambiarContrasena(clienteId: number, actual: string, nueva: string) {
    const cliente = await this.prisma.clientes.findUnique({
      where: { ClienteID: clienteId },
    });

    if (!cliente) throw new NotFoundException('Cliente no encontrado.');

    // Verificar que la contraseña actual coincida
    const coincide = await bcrypt.compare(actual, cliente.Contrase_a);
    if (!coincide) throw new BadRequestException('Contraseña actual incorrecta.');

    // Hashear la nueva contraseña
    const salt = await bcrypt.genSalt();
    const hashNueva = await bcrypt.hash(nueva, salt);

    // Actualizar la contraseña en la base de datos
    await this.prisma.clientes.update({
      where: { ClienteID: clienteId },
      data: { Contrase_a: hashNueva },
    });

    return { mensaje: 'Contraseña actualizada correctamente' };
  }
}
