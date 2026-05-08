import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrderEntity } from './entities/order.entity';

@Injectable()
export class OrderService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(OrderEntity)
    private readonly orderRepository: Repository<OrderEntity>,
  ) {}

  async create(userId: number, dto: CreateOrderDto) {
    return await this.dataSource.transaction(async (manager) => {
      const order = manager.create(OrderEntity, {
        userId,
        productId: dto.productId,
        quantity: dto.quantity,
        status: 'complete',
      });
      return await manager.save(OrderEntity, order);
    });
  }

  async findAll(userId: number) {
    return await this.orderRepository.find({ where: { userId } });
  }
}
