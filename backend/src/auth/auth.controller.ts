import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import {
  AuthenticatedUser,
  CurrentUser,
} from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import {
  extractClientIp,
  parseBrowser,
} from '../common/utils/request-meta.util';
import { AuthService } from './auth.service';
import {
  EvaluatePasswordDto,
  ForgotPasswordDto,
  LoginDto,
  RegisterDto,
  ResetPasswordDto,
} from './dto/auth.dto';

@ApiTags('Autenticación y Seguridad')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Get('captcha')
  @ApiOperation({ summary: 'Generar nuevo CAPTCHA SVG para el login' })
  getCaptcha() {
    return this.authService.getCaptcha();
  }

  @Post('evaluate-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Evaluar fortaleza de contraseña (debil, intermedio, fuerte)',
  })
  evaluatePassword(@Body() dto: EvaluatePasswordDto) {
    return this.authService.evaluatePassword(dto.password);
  }

  @Post('register')
  @ApiOperation({
    summary: 'Registrar nuevo usuario validando fortaleza y encriptando con bcrypt',
  })
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary:
      'Iniciar sesión con CAPTCHA, bloqueo tras 3 intentos fallidos y log de ingreso',
  })
  login(@Body() dto: LoginDto, @Req() req: Request) {
    const userAgent = String(req.headers['user-agent'] || '');
    return this.authService.login(dto, {
      ip: extractClientIp(req),
      browser: parseBrowser(userAgent),
      userAgent,
    });
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Cerrar sesión y registrar evento de salida en el log de acceso',
  })
  logout(@CurrentUser() user: AuthenticatedUser, @Req() req: Request) {
    const userAgent = String(req.headers['user-agent'] || '');
    return this.authService.logout(user, {
      ip: extractClientIp(req),
      browser: parseBrowser(userAgent),
      userAgent,
    });
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Obtener perfil del usuario autenticado' })
  getProfile(@CurrentUser() user: AuthenticatedUser) {
    return this.authService.getProfile(user.id);
  }

  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Solicitar código de recuperación de contraseña',
  })
  forgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.authService.forgotPassword(dto);
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Restablecer contraseña mediante código de recuperación',
  })
  resetPassword(@Body() dto: ResetPasswordDto) {
    return this.authService.resetPassword(dto);
  }
}
