import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
// jwt debe coincidir con el nombre de la estrategia JWT
export class JwtAuthGuard extends AuthGuard('jwt') {
   
}