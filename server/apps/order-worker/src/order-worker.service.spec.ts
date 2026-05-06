import { Test, TestingModule } from '@nestjs/testing';
import { OrderCreatedDto } from './dto/order-created.dto';
import { OrderWorkerService } from './order-worker.service';

describe('OrderWorkerService', () => {
  let orderWorkerService: OrderWorkerService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [OrderWorkerService],
    }).compile();

    orderWorkerService = module.get(OrderWorkerService);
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

      const promise = orderWorkerService.handleOrderCreated(dto);

      await expect(promise).resolves.not.toThrow();
    });
  });
});
