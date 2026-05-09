import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { REDIS_CLIENT } from '@app/cache-manager';
import { type RedisClientType } from 'redis';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MESSAGE_QUEUE_SERVICE } from '@app/message-queue';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrderEntity } from './entities/order.entity';

@Injectable()
export class OrderService {
  constructor(
    @Inject(REDIS_CLIENT)
    private readonly redisClient: RedisClientType,
    @InjectRepository(OrderEntity)
    private readonly orderRepository: Repository<OrderEntity>,
    @Inject(MESSAGE_QUEUE_SERVICE)
    private readonly messageQueueClient: ClientProxy,
  ) {}

  async create(userId: number, dto: CreateOrderDto) {
    const cacheKey = `product_quantity:${dto.productId}`;
    const remaining = await this.redisClient.decrBy(cacheKey, dto.quantity);

    if (remaining < 0) {
      await this.redisClient.incrBy(cacheKey, dto.quantity);
      throw new BadRequestException('Product quantity insufficient');
    }

    this.messageQueueClient.emit('order_created', { userId, ...dto });
    return { message: 'Processing order' };
  }

  async findAll(userId: number) {
    return await this.orderRepository.find({ where: { userId } });
  }
}
