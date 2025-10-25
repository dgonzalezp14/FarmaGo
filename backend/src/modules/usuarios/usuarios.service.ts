import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { UpdateClienteDto } from '../../auth/dto/cliente/actualizar-cliente.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsuariosService {
  constructor(private prisma: PrismaService) {}

  async obtenerPerfil(clienteId: number) {
    const cliente = await this.prisma.clientes.findUnique({
      where: { ClienteID: clienteId },
    });
console.log(cliente);
    if (!cliente) throw new NotFoundException('Cliente no encontrado.');

    return cliente;
    
  }

  async actualizarPerfil(clienteId: number, dto: UpdateClienteDto) {
    const cliente = await this.prisma.clientes.findUnique({
      where: { ClienteID: clienteId },
    });

    if (!cliente) throw new NotFoundException('Cliente no encontrado.');

    // Si actualiza contraseña, hacer hash
    if (dto.Contrasena) {
      const salt = await bcrypt.genSalt();
      dto.Contrasena = await bcrypt.hash(dto.Contrasena, salt);
    }

    return this.prisma.clientes.update({
      where: { ClienteID: clienteId },
      data: dto,
    });
  }
}
