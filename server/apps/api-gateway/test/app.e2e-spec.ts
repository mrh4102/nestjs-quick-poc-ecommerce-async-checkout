import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateOrderDto } from '../src/order/dto/create-order.dto';
import { OrderEntity } from '../src/order/entities/order.entity';
import { CreateProductDto } from '../src/product/dto/create-product.dto';
import { ProductEntity } from '../src/product/entities/product.entity';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;
  let orderRepository: Repository<OrderEntity>;
  let productRepository: Repository<ProductEntity>;

  async function clearDatabase() {
    await productRepository.deleteAll();
    await orderRepository.deleteAll();
  }

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    orderRepository = app.get(getRepositoryToken(OrderEntity));
    productRepository = app.get(getRepositoryToken(ProductEntity));
    await app.init();
    await clearDatabase();
  });

  afterAll(async () => {
    await clearDatabase();
    await app.close();
  });

  let productId: number = 0;

  describe('Product', () => {
    describe('select zero products initially', () => {
      it('should select zero products initially', async () => {
        const response = await request(app.getHttpServer()).get('/products');
        expect(response.status).toBe(200);
        expect(response.headers['content-type']).toMatch(/json/);
        expect(response.body.length).toBe(0);
      });
    });

    describe('create a product', () => {
      it('should create a product', async () => {
        const createDto: CreateProductDto = { name: 'Product 1', quantity: 1 };
        const response = await request(app.getHttpServer())
          .post('/products')
          .send(createDto);
        expect(response.status).toBe(201);
        expect(response.headers['content-type']).toMatch(/json/);
        expect(response.body.id).toEqual(expect.any(Number));
        expect(response.body).toMatchObject(createDto);
        expect(new Date(response.body.created).toString()).not.toBe(
          'Invalid Date',
        );
        expect(new Date(response.body.updated).toString()).not.toBe(
          'Invalid Date',
        );
        productId = response.body.id;
      });
    });

    describe('select products after creation', () => {
      it('should select products after creation', async () => {
        const response = await request(app.getHttpServer()).get('/products');
        expect(response.status).toBe(200);
        expect(response.headers['content-type']).toMatch(/json/);
        expect(response.body.length).toBe(1);
      });
    });
  });

  describe('Order', () => {
    describe('select zero orders initially', () => {
      it('should select zero orders initially', async () => {
        const response = await request(app.getHttpServer()).get('/orders');
        expect(response.status).toBe(200);
        expect(response.headers['content-type']).toMatch(/json/);
        expect(response.body.length).toBe(0);
      });
    });

    describe('create an order', () => {
      it('should create an order', async () => {
        const createDto: CreateOrderDto = { productId, quantity: 1 };
        const response = await request(app.getHttpServer())
          .post('/orders')
          .send(createDto);
        expect(response.status).toBe(201);
        expect(response.headers['content-type']).toMatch(/json/);
      });

      it('should throw if insufficient stocks from cache', async () => {
        const createDto: CreateOrderDto = { productId, quantity: 1 };
        const response = await request(app.getHttpServer())
          .post('/orders')
          .send(createDto);
        expect(response.status).toBe(400);
        expect(response.headers['content-type']).toMatch(/json/);
        expect(response.body.message).toEqual('Product quantity insufficient');
      });
    });

    describe('select orders after creation', () => {
      it('should select orders after creation', async () => {
        const createDto: CreateOrderDto = { productId, quantity: 1 };
        const maxAttempts = 5;
        for (let i = 0; i < maxAttempts; i++) {
          const response = await request(app.getHttpServer()).get('/orders');
          expect(response.status).toBe(200);
          expect(response.headers['content-type']).toMatch(/json/);
          if (response.body.length === 0) {
            await new Promise((res) => setTimeout(res, 1000));
            continue;
          }
          expect(response.body.length).toBe(1);
          const order = response.body[0];
          expect(order.id).toEqual(expect.any(Number));
          expect(order.userId).toEqual(expect.any(Number));
          expect(order).toMatchObject(createDto);
          expect(new Date(order.created).toString()).not.toBe('Invalid Date');
          expect(new Date(order.updated).toString()).not.toBe('Invalid Date');
        }
      }, 10000);
    });
  });
});
