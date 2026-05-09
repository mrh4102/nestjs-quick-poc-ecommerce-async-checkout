import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { REDIS_CLIENT } from '@app/cache-manager';
import { getRepositoryToken } from '@nestjs/typeorm';
import { MESSAGE_QUEUE_SERVICE } from '@app/message-queue';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrderEntity } from './entities/order.entity';
import { OrderService } from './order.service';

describe('OrderService', () => {
  let orderService: OrderService;

  const mockRedisClient = {
    incrBy: jest.fn(),
    decrBy: jest.fn(),
  };

  const mockOrderRepository = {
    save: jest.fn(),
    find: jest.fn(),
  };

  const mockMessageQueueClient = {
    emit: jest.fn(),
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
          provide: REDIS_CLIENT,
          useValue: mockRedisClient,
        },
        {
          provide: getRepositoryToken(OrderEntity),
          useValue: mockOrderRepository,
        },
        {
          provide: MESSAGE_QUEUE_SERVICE,
          useValue: mockMessageQueueClient,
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

      const result = await orderService.create(mockOrder.userId, dto);

      expect(result).toEqual({ message: 'Processing order' });
      expect(mockMessageQueueClient.emit).toHaveBeenCalledWith(
        'order_created',
        { userId: mockOrder.userId, productId, quantity },
      );
    });

    it('should throw if insufficient stocks from cache', async () => {
      const { userId, productId } = mockOrder;
      const dto: CreateOrderDto = { productId, quantity: 99 };
      mockRedisClient.decrBy.mockResolvedValue(-1);

      await expect(orderService.create(userId, dto)).rejects.toThrow(
        new BadRequestException('Product quantity insufficient'),
      );
      expect(mockRedisClient.incrBy).toHaveBeenCalledWith(
        expect.any(String),
        dto.quantity,
      );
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
