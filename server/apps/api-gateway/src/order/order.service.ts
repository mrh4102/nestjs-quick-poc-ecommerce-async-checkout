import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { REDIS_CLIENT } from '@app/cache-manager';
import { type RedisClientType } from 'redis';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrderEntity } from './entities/order.entity';
import { ProductEntity } from '../product/entities/product.entity';

@Injectable()
export class OrderService {
  constructor(
    @Inject(REDIS_CLIENT)
    private readonly redisClient: RedisClientType,
    private readonly dataSource: DataSource,
    @InjectRepository(OrderEntity)
    private readonly orderRepository: Repository<OrderEntity>,
  ) {}

  async create(userId: number, dto: CreateOrderDto) {
    const cacheKey = `product_quantity:${dto.productId}`;
    const remaining = await this.redisClient.decrBy(cacheKey, dto.quantity);

    if (remaining < 0) {
      await this.redisClient.incrBy(cacheKey, dto.quantity);
      throw new BadRequestException('Product quantity insufficient');
    }

    try {
      return await this.dataSource.transaction(async (manager) => {
        const product = await manager.findOneBy(ProductEntity, {
          id: dto.productId,
        });

        if (!product) {
          throw new NotFoundException('Product not found');
        }
        if (product.quantity < dto.quantity) {
          throw new BadRequestException('Product quantity insufficient');
        }

        const updateResult = await manager
          .createQueryBuilder()
          .update(ProductEntity)
          .set({ quantity: () => 'quantity - :qty' })
          .where('id = :id AND quantity >= :qty', {
            id: dto.productId,
            qty: dto.quantity,
          })
          .execute();

        if (updateResult.affected === 0) {
          throw new BadRequestException('Product quantity insufficient');
        }

        const order = manager.create(OrderEntity, {
          userId,
          productId: dto.productId,
          quantity: dto.quantity,
          status: 'complete',
        });
        return await manager.save(OrderEntity, order);
      });
    } catch (e) {
      await this.redisClient.incrBy(cacheKey, dto.quantity);
      throw e;
    }
  }

  async findAll(userId: number) {
    return await this.orderRepository.find({ where: { userId } });
  }
}
