import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Product } from '../products/entities/product.entity';
import { AssistantController } from './assistant.controller';
import { AssistantService } from './assistant.service';

@Module({
  imports: [ConfigModule, TypeOrmModule.forFeature([Product])],
  controllers: [AssistantController],
  providers: [AssistantService],
})
export class AssistantModule {}
