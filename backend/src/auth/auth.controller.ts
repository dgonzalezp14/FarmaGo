import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginClienteDto } from './dto/login/login.cliente.dto';
import { ClienteDto } from './dto/registro/register.cliente.dto';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('login')
  async login(@Body() dto: LoginClienteDto) {
    const clientes = await this.authService.validateUser(dto.Correo, dto.Contrasena);
    return this.authService.login(clientes);
  }

  @Post('register')
  async test(@Body() dto: ClienteDto ) {
    return this.authService.registrarCliente( dto.Nombres, dto.Apellidos, dto.Celular, dto.Correo, dto.Contrasena, dto.LatitudDireccion_Default, dto.LongitudDireccion_Default, dto.LatitudDireccion_Actual, dto.LongitudDireccion_Actual, dto.FechaCreacion);
}

}