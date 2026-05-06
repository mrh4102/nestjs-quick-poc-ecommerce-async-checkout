import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { Transport } from '@nestjs/microservices';
import { OrderWorkerModule } from './order-worker.module';

async function bootstrap() {
  const app = await NestFactory.create(OrderWorkerModule);
  const configService = app.get<ConfigService>(ConfigService);
  app.connectMicroservice({
    transport: Transport.RMQ,
    options: {
      urls: [configService.get('MQ_URL')],
      queue: 'app_queue',
      queueOptions: {
        durable: false,
      },
    },
  });
  await app.startAllMicroservices();
}
bootstrap();
