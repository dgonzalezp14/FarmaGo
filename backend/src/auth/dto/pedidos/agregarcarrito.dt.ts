import { IsInt, IsString, Min, IsNotEmpty } from 'class-validator';

export class AgregarCarritoDto {
    @IsInt()
    @Min(1)
    menuId: number;

    @IsInt()
    @Min(1)
    cantidad: number;

    @IsString()
    Descripcion: string;

    
}


