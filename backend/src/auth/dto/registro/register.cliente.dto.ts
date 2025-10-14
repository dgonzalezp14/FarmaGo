import { IsNumber, IsString, MinLength, IsEmail, IsDateString, IsOptional } from 'class-validator';

export class ClienteDto {


  @IsString()
  Nombres: string;

  @IsString()
  Apellidos: string;

  @IsString()
  Celular: string;

  @IsEmail()
  Correo: string;

  @IsString()
  @MinLength(4)
  Contrasena: string;
  @IsNumber()
  LatitudDireccion_Default: number;

  @IsNumber()
  LongitudDireccion_Default: number;
  
  @IsOptional()
  @IsNumber()
  LatitudDireccion_Actual: number;

  @IsOptional()
  @IsNumber()
  LongitudDireccion_Actual: number;


  @IsDateString() 
  FechaCreacion: Date; 
}