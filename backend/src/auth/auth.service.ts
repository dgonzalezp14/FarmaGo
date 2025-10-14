import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

 async validateUser(Correo: string, Contrasena: string) {
  const clientes = await this.prisma.clientes.findUnique({
    where: { Correo }
  });

  //console.log('Usuario encontrado:', usuario);

  if (!clientes) { 
    throw new UnauthorizedException('Credenciales inválidas');
  }

 // console.log('Contraseña en DB:', usuario.Contrasena);
  const isPasswordValid = await bcrypt.compare(Contrasena, clientes.Contrase_a);

 // console.log('contraseña invalida', isPasswordValid);

  if (!isPasswordValid) {
    throw new UnauthorizedException('Credenciales inválidas');
  }

  await this.prisma.clientes.update({
    where: { ClienteID: clientes.ClienteID },
    data: { FechaCreacion: new Date() },
  });

  return clientes;
}

async login(clientes: any) {
  const payload = {
    sub: clientes.ClienteID,
    email: clientes.Correo,
    ClienteID : clientes.ClienteID,
    nombres : clientes.Nombres,
  };
 // console.log('Payload JWT:', payload);
  return  {
    access_token: this.jwtService.sign(payload),
  };
}


  async registrarCliente( Nombres: string, Apellidos: string, Celular: string , Correo: string , Contraseña: string, LatitudDireccion_Default: number, LongitudDireccion_Default: number, LatitudDireccion_Actual: number, LongitudDireccion_Actual: number,  FechaCreacion: Date) {
    const hashedPassword = await bcrypt.hash(Contraseña, 10);
    return this.prisma.clientes.create({
      data: {
        Nombres,
        Apellidos,
        Celular,
        Correo,
        Contrase_a: hashedPassword,
        LatitudDireccion_Default,
        LongitudDireccion_Default,
        LatitudDireccion_Actual,
        LongitudDireccion_Actual,
        FechaCreacion
      },
    });
  }
}
