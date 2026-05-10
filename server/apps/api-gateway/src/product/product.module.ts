import { Module } from '@nestjs/common';
import { CacheManagerModule } from '@app/cache-manager';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductEntity } from './entities/product.entity';
import { ProductController } from './product.controller';
import { ProductService } from './product.service';
import { CacheWarmerService } from './cache-warmer.service';

@Module({
  imports: [CacheManagerModule, TypeOrmModule.forFeature([ProductEntity])],
  controllers: [ProductController],
  providers: [ProductService, CacheWarmerService],
})
export class ProductModule {}
