import { Inject, Injectable } from '@nestjs/common';
import { REDIS_CLIENT } from '@app/cache-manager';
import { type RedisClientType } from 'redis';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateProductDto } from './dto/create-product.dto';
import { ProductEntity } from './entities/product.entity';

@Injectable()
export class ProductService {
  constructor(
    @Inject(REDIS_CLIENT)
    private readonly redisClient: RedisClientType,
    @InjectRepository(ProductEntity)
    private readonly productRepository: Repository<ProductEntity>,
  ) {}

  async create(dto: CreateProductDto) {
    const product = await this.productRepository.save(dto);
    const cacheKey = `product_quantity:${product.id}`;
    await this.redisClient.set(cacheKey, product.quantity);
    return product;
  }

  async findAll() {
    return await this.productRepository.find();
  }
}
