import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrderEntity } from './entities/order.entity';

@Injectable()
export class OrderService {
  constructor(
    @InjectRepository(OrderEntity)
    private readonly orderRepository: Repository<OrderEntity>,
  ) {}

  async create(userId: number, dto: CreateOrderDto) {
    return await this.orderRepository.save({ userId, ...dto });
  }

  async findAll(userId: number) {
    return await this.orderRepository.find({ where: { userId } });
  }
}
