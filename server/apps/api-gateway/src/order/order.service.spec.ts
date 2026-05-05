import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrderEntity } from './entities/order.entity';
import { OrderService } from './order.service';

describe('OrderService', () => {
  let orderService: OrderService;

  const mockOrderRepository = {
    save: jest.fn(),
    find: jest.fn(),
  };

  const mockOrder: OrderEntity = {
    id: 1,
    userId: 1,
    productId: 1,
    quantity: 1,
    status: 'complete',
    created: new Date(),
    updated: new Date(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrderService,
        {
          provide: getRepositoryToken(OrderEntity),
          useValue: mockOrderRepository,
        },
      ],
    }).compile();

    orderService = module.get(OrderService);
  });

  afterEach(async () => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create and return a new order', async () => {
      const { productId, quantity } = mockOrder;
      const dto: CreateOrderDto = { productId, quantity };
      mockOrderRepository.save.mockResolvedValue(mockOrder);

      const result = await orderService.create(mockOrder.userId, dto);

      expect(result).toEqual(mockOrder);
      expect(mockOrderRepository.save).toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('should return all orders for a specific user', async () => {
      mockOrderRepository.find.mockResolvedValue([mockOrder]);

      const result = await orderService.findAll(mockOrder.userId);

      expect(result).toEqual([mockOrder]);
      expect(mockOrderRepository.find).toHaveBeenCalled();
    });
  });
});
