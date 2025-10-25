import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from 'prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { MenusModule } from '@modules/menu/menu.module';
import { PedidosModule } from '@modules/pedidos/pedidos.module';
import { CarritoModule } from '@modules/carrito/carrito.module';
import { UsuariosModule } from '@modules/usuarios/usuarios.module';
import { FacturasModule } from '@modules/facturas/factura.module';

@Module({
  imports: [PrismaModule,  AuthModule, MenusModule, PedidosModule, CarritoModule, UsuariosModule, FacturasModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
