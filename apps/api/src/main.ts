import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import { AppModule } from './app.module';
import { readHost, readPort } from './runtime-config';

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter(),
  );
  app.setGlobalPrefix('api');
  app.enableShutdownHooks();
  const port = readPort(process.env.PORT);
  const host = readHost(process.env.HOST);
  await app.listen(port, host);
}

void bootstrap();
