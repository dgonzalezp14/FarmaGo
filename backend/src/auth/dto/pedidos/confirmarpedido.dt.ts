import { IsString, IsNotEmpty } from 'class-validator';

export class ConfirmarPedidoDto {
    @IsString()
    @IsNotEmpty()
    direccionEntrega: string;
}