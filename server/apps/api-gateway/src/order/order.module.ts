import { Module } from '@nestjs/common';
import { CacheManagerModule } from '@app/cache-manager';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MessageQueueModule } from '@app/message-queue';
import { OrderEntity } from './entities/order.entity';
import { OrderController } from './order.controller';
import { OrderService } from './order.service';

@Module({
  imports: [
    CacheManagerModule,
    TypeOrmModule.forFeature([OrderEntity]),
    MessageQueueModule,
  ],
  controllers: [OrderController],
  providers: [OrderService],
})
export class OrderModule {}
