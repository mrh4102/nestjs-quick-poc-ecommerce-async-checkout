import { Test, TestingModule } from '@nestjs/testing';
import { OrderCreatedDto } from './dto/order-created.dto';
import { NotificationWorkerService } from './notification-worker.service';

describe('NotificationWorkerService', () => {
  let notificationWorkerService: NotificationWorkerService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [NotificationWorkerService],
    }).compile();

    notificationWorkerService = module.get(NotificationWorkerService);
  });

  afterEach(async () => {
    jest.clearAllMocks();
  });

  describe('handleOrderCreated', () => {
    it('should be called successfully', async () => {
      const dto: OrderCreatedDto = {
        userId: 1,
        productId: 1,
        quantity: 1,
      };

      const promise = notificationWorkerService.handleOrderCreated(dto);

      await expect(promise).resolves.not.toThrow();
    });
  });
});
