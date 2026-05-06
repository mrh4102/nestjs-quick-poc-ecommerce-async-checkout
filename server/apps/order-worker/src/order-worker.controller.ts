import { Controller } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { OrderCreatedDto } from './dto/order-created.dto';
import { OrderWorkerService } from './order-worker.service';

@Controller()
export class OrderWorkerController {
  constructor(private readonly orderWorkerService: OrderWorkerService) {}

  @EventPattern('order_created')
  handleOrderCreated(@Payload() dto: OrderCreatedDto) {
    this.orderWorkerService.handleOrderCreated(dto);
  }
}
