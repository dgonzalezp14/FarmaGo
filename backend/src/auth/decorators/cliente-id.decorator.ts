import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/**
 * Decorator para obtener el ID del cliente autenticado (ClienteID) 
 * directamente del objeto 'request.user' (inyectado por Passport/JWT).
 * * Uso: @ClienteID() clienteId: number
 */export const ClienteID = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    return request.user?.ClienteID; 
  },
);
