import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export class EvaluatePasswordDto {
  @ApiProperty({ example: 'Bebidas2026!' })
  @IsString({ message: 'La contraseña debe ser un texto válido.' })
  password: string;
}

export class RegisterDto {
  @ApiProperty({ example: 'Carlos Mendoza' })
  @IsString()
  @IsNotEmpty({ message: 'El nombre completo es requerido.' })
  @MinLength(3, { message: 'El nombre debe tener al menos 3 caracteres.' })
  @MaxLength(150)
  nombre: string;

  @ApiProperty({ example: 'carlos@bebidas.bo' })
  @IsEmail({}, { message: 'Debes ingresar un correo electrónico válido.' })
  @MaxLength(150)
  email: string;

  @ApiProperty({ example: '+591 70012345' })
  @IsString()
  @IsNotEmpty({ message: 'El teléfono es requerido.' })
  @Matches(/^[0-9+\-\s()]{7,20}$/, {
    message: 'El teléfono debe contener entre 7 y 20 dígitos válidos.',
  })
  telefono: string;

  @ApiProperty({ example: 'Cliente2026!' })
  @IsString()
  @MinLength(8, {
    message: 'La contraseña debe tener al menos 8 caracteres.',
  })
  @MaxLength(100)
  password: string;

  @ApiPropertyOptional({
    enum: ['cliente', 'operador'],
    default: 'cliente',
    description: 'Rol opcional para pruebas (admin solo mediante semilla o BD)',
  })
  @IsOptional()
  @IsIn(['cliente', 'operador'], {
    message: 'Solo se permite registrarse como cliente u operador.',
  })
  role?: 'cliente' | 'operador';
}

export class LoginDto {
  @ApiProperty({ example: 'admin@bebidas.bo' })
  @IsEmail({}, { message: 'Ingresa un correo electrónico válido.' })
  email: string;

  @ApiProperty({ example: 'Admin123!' })
  @IsString()
  @IsNotEmpty({ message: 'La contraseña es requerida.' })
  password: string;

  @ApiProperty({ example: 'a1b2c3d4-...' })
  @IsString()
  @IsNotEmpty({ message: 'El identificador de CAPTCHA es requerido.' })
  captchaId: string;

  @ApiProperty({ example: 'AB12C' })
  @IsString()
  @IsNotEmpty({ message: 'Debes ingresar el código del CAPTCHA.' })
  captchaText: string;
}

export class ForgotPasswordDto {
  @ApiProperty({ example: 'cliente@bebidas.bo' })
  @IsEmail({}, { message: 'Ingresa un correo electrónico válido.' })
  email: string;
}

export class ResetPasswordDto {
  @ApiProperty({ example: 'cliente@bebidas.bo' })
  @IsEmail({}, { message: 'Ingresa un correo electrónico válido.' })
  email: string;

  @ApiProperty({ example: '482910' })
  @IsString()
  @IsNotEmpty({ message: 'El código de recuperación es requerido.' })
  code: string;

  @ApiProperty({ example: 'NuevaClave2026!' })
  @IsString()
  @MinLength(8, {
    message: 'La nueva contraseña debe tener al menos 8 caracteres.',
  })
  newPassword: string;
}
