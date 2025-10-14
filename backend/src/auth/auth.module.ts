import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport'; 
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { PrismaService } from '../../prisma/prisma.service'; 
import { JwtStrategy } from './strategies/jwt.strategy'; 

@Module({
  imports: [
    // PassportModule para que funcione AuthGuard('jwt')
    PassportModule.register({ defaultStrategy: 'jwt' }), 

    // Configuración de JWT
    JwtModule.register({
      secret: process.env.JWT_SECRET, 
      signOptions: { expiresIn: '1h' },
    }),
  ],
    //  la estrategia JWT para que la guardia la pueda usar
  controllers: [AuthController],
  providers: [
    AuthService, 
    PrismaService,
    JwtStrategy, 
  ],
  exports: [
    JwtModule, 
    PassportModule
  ]
})
export class AuthModule {}