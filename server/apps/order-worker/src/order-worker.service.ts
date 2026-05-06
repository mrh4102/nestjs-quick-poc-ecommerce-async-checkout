import { Injectable } from '@nestjs/common';
import { OrderCreatedDto } from './dto/order-created.dto';

@Injectable()
export class OrderWorkerService {
  async handleOrderCreated(dto: OrderCreatedDto) {
    console.log('OrderWorkerService received data:', dto);
  }
}
