import { Test, TestingModule } from '@nestjs/testing';
import { OrderCreatedDto } from './dto/order-created.dto';
import { NotificationWorkerController } from './notification-worker.controller';
import { NotificationWorkerService } from './notification-worker.service';

describe('NotificationWorkerController', () => {
  let notificationWorkerController: NotificationWorkerController;

  const mockNotificationWorkerService = {
    handleOrderCreated: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [NotificationWorkerController],
      providers: [
        {
          provide: NotificationWorkerService,
          useValue: mockNotificationWorkerService,
        },
      ],
    }).compile();

    notificationWorkerController = module.get(NotificationWorkerController);
  });

  afterEach(async () => {
    jest.clearAllMocks();
  });

  describe('handleOrderCreated', () => {
    it('should forward payload to the service', async () => {
      const dto: OrderCreatedDto = {
        userId: 1,
        productId: 1,
        quantity: 1,
      };

      notificationWorkerController.handleOrderCreated(dto);

      expect(
        mockNotificationWorkerService.handleOrderCreated,
      ).toHaveBeenCalledWith(dto);
    });
  });
});
