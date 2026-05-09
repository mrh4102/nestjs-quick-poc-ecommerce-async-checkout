import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { REDIS_CLIENT } from '@app/cache-manager';
import { DataSource } from 'typeorm';
import { OrderCreatedDto } from './dto/order-created.dto';
import { OrderWorkerService } from './order-worker.service';
import { OrderEntity } from './entities/order.entity';
import { ProductEntity } from './entities/product.entity';

describe('OrderWorkerService', () => {
  let orderWorkerService: OrderWorkerService;

  const mockRedisClient = {
    incrBy: jest.fn(),
    decrBy: jest.fn(),
  };

  const mockEntityManager = {
    createQueryBuilder: jest.fn().mockReturnThis(),
    update: jest.fn().mockReturnThis(),
    set: jest.fn().mockReturnThis(),
    where: jest.fn().mockReturnThis(),
    execute: jest.fn(),
    findOneBy: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
  };

  const mockDataSource = {
    transaction: jest.fn((cb) => cb(mockEntityManager)),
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

  const mockProduct: ProductEntity = {
    id: 1,
    name: 'Product 1',
    quantity: 99,
    created: new Date(),
    updated: new Date(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrderWorkerService,
        {
          provide: REDIS_CLIENT,
          useValue: mockRedisClient,
        },
        {
          provide: DataSource,
          useValue: mockDataSource,
        },
      ],
    }).compile();

    orderWorkerService = module.get(OrderWorkerService);
  });

  afterEach(async () => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create and return a new order', async () => {
      const { userId, productId, quantity, status } = mockOrder;
      const dto: OrderCreatedDto = { userId, productId, quantity };
      const orderData = { userId, productId, quantity, status };
      mockRedisClient.decrBy.mockResolvedValue(mockProduct.quantity);
      mockEntityManager.findOneBy.mockResolvedValue(mockProduct);
      mockEntityManager.execute.mockResolvedValue({ affected: 1 });
      mockEntityManager.create.mockReturnValue(orderData);
      mockEntityManager.save.mockResolvedValue(mockOrder);

      const result = await orderWorkerService.handleOrderCreated(dto);

      expect(result).toEqual(mockOrder);
      expect(mockDataSource.transaction).toHaveBeenCalled();
      expect(mockEntityManager.findOneBy).toHaveBeenCalled();
      expect(mockEntityManager.execute).toHaveBeenCalled();
      expect(mockEntityManager.create).toHaveBeenCalled();
      expect(mockEntityManager.save).toHaveBeenCalled();
    });

    it('should throw NotFoundException if product is not found', async () => {
      const { userId, productId } = mockOrder;
      const dto: OrderCreatedDto = { userId, productId, quantity: 99 };
      mockRedisClient.decrBy.mockResolvedValue(mockProduct.quantity);
      mockEntityManager.findOneBy.mockResolvedValue(null);

      await expect(orderWorkerService.handleOrderCreated(dto)).rejects.toThrow(
        new NotFoundException('Product not found'),
      );
      expect(mockEntityManager.findOneBy).toHaveBeenCalled();
      expect(mockRedisClient.incrBy).toHaveBeenCalledWith(
        expect.any(String),
        dto.quantity,
      );
    });

    it('should throw BadRequestException if insufficient stocks', async () => {
      const { userId, productId } = mockOrder;
      const dto: OrderCreatedDto = { userId, productId, quantity: 99 + 1 };
      mockRedisClient.decrBy.mockResolvedValue(mockProduct.quantity);
      mockEntityManager.findOneBy.mockResolvedValue(mockProduct);

      await expect(orderWorkerService.handleOrderCreated(dto)).rejects.toThrow(
        new BadRequestException('Product quantity insufficient'),
      );
      expect(mockEntityManager.findOneBy).toHaveBeenCalled();
      expect(mockRedisClient.incrBy).toHaveBeenCalledWith(
        expect.any(String),
        dto.quantity,
      );
    });

    it('should throw BadRequestException if atomic update fails', async () => {
      const { userId, productId } = mockOrder;
      const dto: OrderCreatedDto = { userId, productId, quantity: 99 };
      mockRedisClient.decrBy.mockResolvedValue(mockProduct.quantity);
      mockEntityManager.findOneBy.mockResolvedValue(mockProduct);
      mockEntityManager.execute.mockResolvedValue({ affected: 0 });

      await expect(orderWorkerService.handleOrderCreated(dto)).rejects.toThrow(
        new BadRequestException('Product quantity insufficient'),
      );
      expect(mockEntityManager.findOneBy).toHaveBeenCalled();
      expect(mockEntityManager.execute).toHaveBeenCalled();
      expect(mockRedisClient.incrBy).toHaveBeenCalledWith(
        expect.any(String),
        dto.quantity,
      );
    });
  });
});
