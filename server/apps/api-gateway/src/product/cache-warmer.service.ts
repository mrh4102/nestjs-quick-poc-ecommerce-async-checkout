import { Inject, Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { REDIS_CLIENT } from '@app/cache-manager';
import { type RedisClientType } from 'redis';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProductEntity } from './entities/product.entity';

@Injectable()
export class CacheWarmerService implements OnApplicationBootstrap {
  constructor(
    @Inject(REDIS_CLIENT)
    private readonly redisClient: RedisClientType,
    @InjectRepository(ProductEntity)
    private readonly productRepository: Repository<ProductEntity>,
  ) {}

  async onApplicationBootstrap() {
    await this.warmUpStock();
  }

  private async warmUpStock() {
    const products = await this.productRepository.find({
      select: ['id', 'quantity'],
    });

    for (const product of products) {
      const cacheKey = `product_quantity:${product.id}`;
      await this.redisClient.set(cacheKey, product.quantity);
    }
  }
}
