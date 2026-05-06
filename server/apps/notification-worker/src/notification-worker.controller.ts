import { Controller } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { OrderCreatedDto } from './dto/order-created.dto';
import { NotificationWorkerService } from './notification-worker.service';

@Controller()
export class NotificationWorkerController {
  constructor(
    private readonly notificationWorkerService: NotificationWorkerService,
  ) {}

  @EventPattern('order_created')
  handleOrderCreated(@Payload() dto: OrderCreatedDto) {
    this.notificationWorkerService.handleOrderCreated(dto);
  }
}
