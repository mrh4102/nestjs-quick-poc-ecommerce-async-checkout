import { Injectable } from '@nestjs/common';
import { OrderCreatedDto } from './dto/order-created.dto';

@Injectable()
export class NotificationWorkerService {
  async handleOrderCreated(dto: OrderCreatedDto) {
    console.log('NotificationWorkerService received data:', dto);
  }
}
