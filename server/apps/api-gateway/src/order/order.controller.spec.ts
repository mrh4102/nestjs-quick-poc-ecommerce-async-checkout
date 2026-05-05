import { Test, TestingModule } from '@nestjs/testing';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrderEntity } from './entities/order.entity';
import { OrderController } from './order.controller';
import { OrderService } from './order.service';

describe('OrderController', () => {
  let orderController: OrderController;

  const mockOrderService = {
    create: jest.fn(),
    findAll: jest.fn(),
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
      controllers: [OrderController],
      providers: [
        {
          provide: OrderService,
          useValue: mockOrderService,
        },
      ],
    }).compile();

    orderController = module.get(OrderController);
  });

  afterEach(async () => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create and return a new order', async () => {
      const { productId, quantity } = mockOrder;
      const dto: CreateOrderDto = { productId, quantity };
      mockOrderService.create.mockResolvedValue(mockOrder);

      const result = await orderController.create(mockOrder.userId, dto);

      expect(result).toEqual(mockOrder);
      expect(mockOrderService.create).toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('should return all orders for a specific user', async () => {
      mockOrderService.findAll.mockResolvedValue([mockOrder]);

      const result = await orderController.findAll(mockOrder.userId);

      expect(result).toEqual([mockOrder]);
      expect(mockOrderService.findAll).toHaveBeenCalled();
    });
  });
});
