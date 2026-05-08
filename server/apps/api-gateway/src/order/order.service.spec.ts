import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { REDIS_CLIENT } from '@app/cache-manager';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrderEntity } from './entities/order.entity';
import { OrderService } from './order.service';
import { ProductEntity } from '../product/entities/product.entity';

describe('OrderService', () => {
  let orderService: OrderService;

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
        OrderService,
        {
          provide: REDIS_CLIENT,
          useValue: mockRedisClient,
        },
        {
          provide: DataSource,
          useValue: mockDataSource,
        },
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
      const { userId, productId, quantity, status } = mockOrder;
      const dto: CreateOrderDto = { productId, quantity };
      const orderData = { userId, productId, quantity, status };
      mockRedisClient.decrBy.mockResolvedValue(mockProduct.quantity);
      mockEntityManager.findOneBy.mockResolvedValue(mockProduct);
      mockEntityManager.execute.mockResolvedValue({ affected: 1 });
      mockEntityManager.create.mockReturnValue(orderData);
      mockEntityManager.save.mockResolvedValue(mockOrder);

      const result = await orderService.create(userId, dto);

      expect(result).toEqual(mockOrder);
      expect(mockDataSource.transaction).toHaveBeenCalled();
      expect(mockEntityManager.findOneBy).toHaveBeenCalled();
      expect(mockEntityManager.execute).toHaveBeenCalled();
      expect(mockEntityManager.create).toHaveBeenCalled();
      expect(mockEntityManager.save).toHaveBeenCalled();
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

    it('should throw NotFoundException if product is not found', async () => {
      const { userId, productId } = mockOrder;
      const dto: CreateOrderDto = { productId, quantity: 99 };
      mockRedisClient.decrBy.mockResolvedValue(mockProduct.quantity);
      mockEntityManager.findOneBy.mockResolvedValue(null);

      await expect(orderService.create(userId, dto)).rejects.toThrow(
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
      const dto: CreateOrderDto = { productId, quantity: 99 + 1 };
      mockRedisClient.decrBy.mockResolvedValue(mockProduct.quantity);
      mockEntityManager.findOneBy.mockResolvedValue(mockProduct);

      await expect(orderService.create(userId, dto)).rejects.toThrow(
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
      const dto: CreateOrderDto = { productId, quantity: 99 };
      mockRedisClient.decrBy.mockResolvedValue(mockProduct.quantity);
      mockEntityManager.findOneBy.mockResolvedValue(mockProduct);
      mockEntityManager.execute.mockResolvedValue({ affected: 0 });

      await expect(orderService.create(userId, dto)).rejects.toThrow(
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

  describe('findAll', () => {
    it('should return all orders for a specific user', async () => {
      mockOrderRepository.find.mockResolvedValue([mockOrder]);

      const result = await orderService.findAll(mockOrder.userId);

      expect(result).toEqual([mockOrder]);
      expect(mockOrderRepository.find).toHaveBeenCalled();
    });
  });
});
