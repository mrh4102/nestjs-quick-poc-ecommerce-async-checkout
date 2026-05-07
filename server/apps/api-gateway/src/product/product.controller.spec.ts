import { Test, TestingModule } from '@nestjs/testing';
import { CreateProductDto } from './dto/create-product.dto';
import { ProductEntity } from './entities/product.entity';
import { ProductController } from './product.controller';
import { ProductService } from './product.service';

describe('ProductController', () => {
  let productController: ProductController;

  const mockProductService = {
    create: jest.fn(),
    findAll: jest.fn(),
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
      controllers: [ProductController],
      providers: [
        {
          provide: ProductService,
          useValue: mockProductService,
        },
      ],
    }).compile();

    productController = module.get(ProductController);
  });

  afterEach(async () => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create and return a new product', async () => {
      const { name, quantity } = mockProduct;
      const dto: CreateProductDto = { name, quantity };
      mockProductService.create.mockResolvedValue(mockProduct);

      const result = await productController.create(dto);

      expect(result).toEqual(mockProduct);
      expect(mockProductService.create).toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('should return all products', async () => {
      mockProductService.findAll.mockResolvedValue([mockProduct]);

      const result = await productController.findAll();

      expect(result).toEqual([mockProduct]);
      expect(mockProductService.findAll).toHaveBeenCalled();
    });
  });
});
