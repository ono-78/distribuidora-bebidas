import {
  BadRequestException,
  ConflictException,
  HttpException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { randomBytes, randomInt } from 'crypto';
import { Repository } from 'typeorm';
import { AccessLogsService } from '../access-logs/access-logs.service';
import { AuthenticatedUser } from '../common/decorators/current-user.decorator';
import { evaluatePasswordStrength } from '../common/utils/password-strength.util';
import { Role } from '../users/entities/role.entity';
import { User } from '../users/entities/user.entity';
import { CaptchaService } from './captcha.service';
import {
  ForgotPasswordDto,
  LoginDto,
  RegisterDto,
  ResetPasswordDto,
} from './dto/auth.dto';
import { PasswordResetToken } from './entities/password-reset-token.entity';

@Injectable()
export class AuthService {
  private readonly maxAttempts = 3;

  constructor(
    @InjectRepository(User)
    private readonly usersRepo: Repository<User>,
    @InjectRepository(Role)
    private readonly rolesRepo: Repository<Role>,
    @InjectRepository(PasswordResetToken)
    private readonly resetTokensRepo: Repository<PasswordResetToken>,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly captchaService: CaptchaService,
    private readonly accessLogsService: AccessLogsService,
  ) {}

  getCaptcha() {
    return this.captchaService.generate();
  }

  evaluatePassword(password: string) {
    return evaluatePasswordStrength(password);
  }

  async register(dto: RegisterDto) {
    const emailNormalized = dto.email.toLowerCase().trim();
    const existing = await this.usersRepo.findOne({
      where: { email: emailNormalized },
    });
    if (existing) {
      throw new ConflictException(
        'Ya existe una cuenta registrada con ese correo electrónico.',
      );
    }

    const strength = evaluatePasswordStrength(dto.password);
    if (strength.level === 'debil') {
      throw new BadRequestException({
        message:
          'La contraseña es muy débil. Debe ser al menos de nivel Intermedio o Fuerte.',
        strength,
      });
    }

    const requestedRole = dto.role || 'cliente';
    const role = await this.rolesRepo.findOne({
      where: { name: requestedRole },
    });
    if (!role) {
      throw new BadRequestException(
        `El rol "${requestedRole}" no está configurado en la base de datos.`,
      );
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = this.usersRepo.create({
      nombre: dto.nombre.trim(),
      email: emailNormalized,
      telefono: dto.telefono.trim(),
      passwordHash,
      passwordStrength: strength.level,
      roleId: role.id,
      role,
      activo: true,
      failedLoginAttempts: 0,
      lockedUntil: null,
    });

    const saved = await this.usersRepo.save(user);
    return {
      message: 'Usuario registrado exitosamente con contraseña encriptada.',
      user: {
        id: saved.id,
        nombre: saved.nombre,
        email: saved.email,
        telefono: saved.telefono,
        role: role.name,
        passwordStrength: saved.passwordStrength,
      },
      strength,
    };
  }

  async login(dto: LoginDto, meta: { ip: string; browser: string; userAgent: string }) {
    const captchaValid = this.captchaService.verify(
      dto.captchaId,
      dto.captchaText,
    );
    if (!captchaValid) {
      throw new BadRequestException(
        'El código CAPTCHA es incorrecto o ha expirado. Intenta nuevamente.',
      );
    }

    const emailNormalized = dto.email.toLowerCase().trim();
    const user = await this.usersRepo.findOne({
      where: { email: emailNormalized },
      relations: ['role'],
    });

    if (!user) {
      throw new UnauthorizedException('Correo o contraseña incorrectos.');
    }

    if (!user.activo) {
      throw new UnauthorizedException('Tu cuenta se encuentra deshabilitada.');
    }

    const now = new Date();
    if (user.lockedUntil && user.lockedUntil.getTime() > now.getTime()) {
      const remainingSeconds = Math.ceil(
        (user.lockedUntil.getTime() - now.getTime()) / 1000,
      );
      throw new HttpException(
        {
          statusCode: 423,
          message: `Cuenta bloqueada temporalmente por exceder los ${this.maxAttempts} intentos fallidos. Intenta nuevamente en ${remainingSeconds} segundos.`,
          locked: true,
          lockedUntil: user.lockedUntil.toISOString(),
          remainingSeconds,
        },
        423,
      );
    }

    // Si el bloqueo ya expiró, reiniciamos el contador
    if (user.lockedUntil && user.lockedUntil.getTime() <= now.getTime()) {
      user.failedLoginAttempts = 0;
      user.lockedUntil = null;
    }

    const passwordMatches = await bcrypt.compare(dto.password, user.passwordHash);
    if (!passwordMatches) {
      user.failedLoginAttempts += 1;

      if (user.failedLoginAttempts >= this.maxAttempts) {
        const lockoutMinutes = Number(
          this.configService.get<string>('LOGIN_LOCKOUT_MINUTES') || 2,
        );
        const lockedUntil = new Date(
          Date.now() + lockoutMinutes * 60 * 1000,
        );
        user.lockedUntil = lockedUntil;
        await this.usersRepo.save(user);

        const remainingSeconds = lockoutMinutes * 60;
        throw new HttpException(
          {
            statusCode: 423,
            message: `Has superado los ${this.maxAttempts} intentos fallidos. Tu acceso fue bloqueado durante ${lockoutMinutes} minuto(s).`,
            locked: true,
            lockedUntil: lockedUntil.toISOString(),
            remainingSeconds,
          },
          423,
        );
      }

      await this.usersRepo.save(user);
      const remainingAttempts = this.maxAttempts - user.failedLoginAttempts;
      throw new UnauthorizedException({
        message: `Contraseña incorrecta. Te queda(n) ${remainingAttempts} intento(s) antes del bloqueo temporal.`,
        attemptsUsed: user.failedLoginAttempts,
        remainingAttempts,
      });
    }

    const nowLogin = new Date();
    user.failedLoginAttempts = 0;
    user.lockedUntil = null;
    user.enLinea = true;
    user.ultimoIngreso = nowLogin;
    await this.usersRepo.save(user);

    const roleName = (user.role?.name || 'cliente') as
      | 'admin'
      | 'operador'
      | 'cliente';

    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      email: user.email,
      nombre: user.nombre,
      role: roleName,
    });

    await this.accessLogsService.recordEvent({
      userId: user.id,
      usuario: user.nombre,
      email: user.email,
      rol: roleName,
      ip: meta.ip,
      evento: 'ingreso',
      browser: meta.browser,
      userAgent: meta.userAgent,
      at: nowLogin,
    });

    return {
      message: 'Inicio de sesión exitoso.',
      accessToken,
      user: {
        id: user.id,
        nombre: user.nombre,
        email: user.email,
        telefono: user.telefono,
        role: roleName,
        passwordStrength: user.passwordStrength,
      },
    };
  }

  async logout(
    user: AuthenticatedUser,
    meta: { ip: string; browser: string; userAgent: string },
  ) {
    const nowLogout = new Date();
    await this.usersRepo.update(
      { id: user.id },
      { enLinea: false, ultimaSalida: nowLogout },
    );

    const logEntry = await this.accessLogsService.recordEvent({
      userId: user.id,
      usuario: user.nombre,
      email: user.email,
      rol: user.role,
      ip: meta.ip,
      evento: 'salida',
      browser: meta.browser,
      userAgent: meta.userAgent,
      at: nowLogout,
    });

    return {
      message: 'Sesión cerrada correctamente y evento de salida registrado en el log.',
      evento: 'salida',
      usuario: logEntry.usuario,
      fecha: logEntry.fecha,
      hora: logEntry.hora,
      fechaHora: logEntry.fechaHora.toISOString(),
    };
  }

  async getProfile(userId: number) {
    const user = await this.usersRepo.findOne({
      where: { id: userId },
      relations: ['role'],
    });
    if (!user) {
      throw new UnauthorizedException('Usuario no encontrado.');
    }
    return {
      id: user.id,
      nombre: user.nombre,
      email: user.email,
      telefono: user.telefono,
      role: user.role?.name || 'cliente',
      passwordStrength: user.passwordStrength,
      createdAt: user.createdAt,
    };
  }

  async forgotPassword(dto: ForgotPasswordDto) {
    const emailNormalized = dto.email.toLowerCase().trim();
    const user = await this.usersRepo.findOne({
      where: { email: emailNormalized },
    });

    if (!user) {
      return {
        message:
          'Si el correo existe en nuestro sistema, se generó un código de recuperación.',
        expiresInMinutes: 15,
      };
    }

    const code = String(randomInt(100000, 999999));
    const token = randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    const entry = this.resetTokensRepo.create({
      userId: user.id,
      code,
      token,
      expiresAt,
      used: false,
    });
    await this.resetTokensRepo.save(entry);

    const isProd =
      this.configService.get<string>('NODE_ENV') === 'production';

    return {
      message:
        'Código de recuperación generado. Úsalo junto con tu correo para restablecer tu contraseña.',
      expiresInMinutes: 15,
      ...(isProd ? {} : { devResetCode: code }),
    };
  }

  async resetPassword(dto: ResetPasswordDto) {
    const emailNormalized = dto.email.toLowerCase().trim();
    const user = await this.usersRepo.findOne({
      where: { email: emailNormalized },
    });
    if (!user) {
      throw new BadRequestException('Correo o código de recuperación inválido.');
    }

    const resetToken = await this.resetTokensRepo.findOne({
      where: {
        userId: user.id,
        code: dto.code.trim(),
        used: false,
      },
      order: { createdAt: 'DESC' },
    });

    if (!resetToken || resetToken.expiresAt.getTime() < Date.now()) {
      throw new BadRequestException(
        'El código de recuperación es inválido o ha expirado.',
      );
    }

    const strength = evaluatePasswordStrength(dto.newPassword);
    if (strength.level === 'debil') {
      throw new BadRequestException({
        message:
          'La nueva contraseña es muy débil. Debe ser Intermedio o Fuerte.',
        strength,
      });
    }

    user.passwordHash = await bcrypt.hash(dto.newPassword, 10);
    user.passwordStrength = strength.level;
    user.failedLoginAttempts = 0;
    user.lockedUntil = null;
    await this.usersRepo.save(user);

    resetToken.used = true;
    await this.resetTokensRepo.save(resetToken);

    return {
      message:
        'Contraseña actualizada y encriptada correctamente. Ya puedes iniciar sesión.',
      passwordStrength: strength.level,
    };
  }
}
