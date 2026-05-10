import { Test, TestingModule } from '@nestjs/testing';
import { REDIS_CLIENT } from '@app/cache-manager';
import { getRepositoryToken } from '@nestjs/typeorm';
import { CreateProductDto } from './dto/create-product.dto';
import { ProductEntity } from './entities/product.entity';
import { ProductService } from './product.service';

describe('ProductService', () => {
  let productService: ProductService;

  const mockRedisClient = {
    set: jest.fn(),
  };

  const mockProductRepository = {
    save: jest.fn(),
    find: jest.fn(),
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
        ProductService,
        {
          provide: REDIS_CLIENT,
          useValue: mockRedisClient,
        },
        {
          provide: getRepositoryToken(ProductEntity),
          useValue: mockProductRepository,
        },
      ],
    }).compile();

    productService = module.get(ProductService);
  });

  afterEach(async () => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create and return a new product', async () => {
      const { name, quantity } = mockProduct;
      const dto: CreateProductDto = { name, quantity };
      mockProductRepository.save.mockResolvedValue(mockProduct);

      const result = await productService.create(dto);

      expect(result).toEqual(mockProduct);
      expect(mockProductRepository.save).toHaveBeenCalled();
      expect(mockRedisClient.set).toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('should return all products', async () => {
      mockProductRepository.find.mockResolvedValue([mockProduct]);

      const result = await productService.findAll();

      expect(result).toEqual([mockProduct]);
      expect(mockProductRepository.find).toHaveBeenCalled();
    });
  });
});
