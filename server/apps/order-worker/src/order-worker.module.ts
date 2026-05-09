import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CacheManagerModule } from '@app/cache-manager';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DatabaseModule } from '@app/database';
import { OrderWorkerController } from './order-worker.controller';
import { OrderWorkerService } from './order-worker.service';
import { OrderEntity } from './entities/order.entity';
import { ProductEntity } from './entities/product.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    CacheManagerModule,
    DatabaseModule,
    TypeOrmModule.forFeature([OrderEntity, ProductEntity]),
  ],
  controllers: [OrderWorkerController],
  providers: [OrderWorkerService],
})
export class OrderWorkerModule {}
