import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AccessLogsModule } from './access-logs/access-logs.module';
import { AccessLog } from './access-logs/entities/access-log.entity';
import { AppController } from './app.controller';
import { AssistantModule } from './assistant/assistant.module';
import { AuthModule } from './auth/auth.module';
import { PasswordResetToken } from './auth/entities/password-reset-token.entity';
import { SeedService } from './database/seed.service';
import { NotificationsModule } from './notifications/notifications.module';
import { OrderItem } from './orders/entities/order-item.entity';
import { Order } from './orders/entities/order.entity';
import { OrdersModule } from './orders/orders.module';
import { Product } from './products/entities/product.entity';
import { ProductsModule } from './products/products.module';
import { ReportsModule } from './reports/reports.module';
import { Role } from './users/entities/role.entity';
import { User } from './users/entities/user.entity';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'mysql',
        host: config.get<string>('DB_HOST') || '127.0.0.1',
        port: Number(config.get<string>('DB_PORT') || 3306),
        username: config.get<string>('DB_USERNAME') || 'root',
        password: config.get<string>('DB_PASSWORD') ?? '',
        database: config.get<string>('DB_NAME') || 'distribuidora_bebidas',
        entities: [
          Role,
          User,
          Product,
          Order,
          OrderItem,
          AccessLog,
          PasswordResetToken,
        ],
        synchronize: config.get<string>('DB_SYNCHRONIZE') === 'true',
        charset: 'utf8mb4',
        timezone: 'local',
      }),
    }),
    UsersModule,
    AccessLogsModule,
    AuthModule,
    ProductsModule,
    OrdersModule,
    ReportsModule,
    NotificationsModule,
    AssistantModule,
  ],
  controllers: [AppController],
  providers: [SeedService],
})
export class AppModule {}
