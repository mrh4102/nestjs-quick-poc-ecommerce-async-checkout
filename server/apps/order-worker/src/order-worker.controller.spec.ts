import { Test, TestingModule } from '@nestjs/testing';
import { OrderCreatedDto } from './dto/order-created.dto';
import { OrderWorkerController } from './order-worker.controller';
import { OrderWorkerService } from './order-worker.service';

describe('OrderWorkerController', () => {
  let orderWorkerController: OrderWorkerController;

  const mockOrderWorkerService = {
    handleOrderCreated: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [OrderWorkerController],
      providers: [
        {
          provide: OrderWorkerService,
          useValue: mockOrderWorkerService,
        },
      ],
    }).compile();

    orderWorkerController = module.get(OrderWorkerController);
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

      orderWorkerController.handleOrderCreated(dto);

      expect(mockOrderWorkerService.handleOrderCreated).toHaveBeenCalledWith(
        dto,
      );
    });
  });
});
