import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.set('trust proxy', 1);
  app.setGlobalPrefix('api');

  app.enableCors({
    origin: true,
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Distribuidora de Bebidas — API REST')
    .setDescription(
      'Documentación oficial de endpoints: Autenticación con CAPTCHA y bloqueo por intentos fallidos, Roles, CRUD de Bebidas con eliminación lógica, Carrito/Pedidos, Log de Acceso (ingreso/salida), Reportes PDF/Estadísticas, Telegram y Asistente Inteligente.',
    )
    .setVersion('1.0.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document);

  const port = Number(process.env.PORT || 3000);
  await app.listen(port, '0.0.0.0');
  console.log(`API corriendo en http://localhost:${port}/api`);
  console.log(`Swagger Docs en http://localhost:${port}/api/docs`);
}
bootstrap();
