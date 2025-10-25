import { IsOptional, IsString, IsEmail, MinLength, IsNumber } from 'class-validator';

export class UpdateClienteDto {
  @IsOptional()
  @IsString()
  Nombres?: string;

  @IsOptional()
  @IsString()
  Apellidos?: string;

  @IsOptional()
  @IsEmail()
  Correo?: string;

  @IsOptional()
  @IsString()
  @MinLength(6)
  Contrasena?: string;

  @IsOptional()
  @IsString()
  Celular?: string;

  @IsOptional()
  @IsString()
  calle?: string;

  @IsOptional()
  @IsString()
  colonia?: string;

  @IsOptional()
  @IsString()
  avenida?: string;

  @IsOptional()
  @IsString()
  numero_casa?: string;

  @IsOptional()
  @IsString()
  departamento?: string;

  @IsOptional()
  @IsString()
  zona?: string;

  @IsOptional()
  @IsString()
  municipio?: string;

  @IsOptional()
  @IsNumber()
  LatitudDireccion_Default?: number;

  @IsOptional()
  @IsNumber()
  LongitudDireccion_Default?: number;
}
