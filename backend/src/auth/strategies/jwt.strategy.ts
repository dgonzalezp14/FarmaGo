import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
/**en este archivos hemos inyectado la funcion del token de encabezado, para validar cada pedido que el usuario realice
 * asi protegemos los endpoints de acceso no autorizados
 * el payload devuele la el id del usuario loggeado y el ExtraJWT obtiene el token que viene en el encabezado del frontend
 */
interface JwtPayload {
    sub: number;
    ClienteID: number;
    email: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      secretOrKey: 'mi_super_secreto_seguro', 
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
    });
  }

  async validate(payload: JwtPayload) {
    return { 
        ClienteID: payload.ClienteID, 
        userId: payload.sub, 
        email: payload.email 
    };
  }
}