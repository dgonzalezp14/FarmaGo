import { IsEmail, IsString, MinLength } from 'class-validator';

export class LoginClienteDto {
  
  @IsEmail()
  Correo: string;

  @IsString()
  @MinLength(4) 
  Contrasena: string;
}