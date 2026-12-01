import 'reflect-metadata';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ExpressAdapter } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { AppModule } from './app.module';
import { API_PREFIX, applyAppConfig } from './app.setup';

/**
 * Vercel serverless entrypoint.
 *
 * Mirrors main.ts (same AppModule + applyAppConfig pipeline) but never
 * listens on a port: the underlying Express instance is returned and invoked
 * directly with the platform-provided req/res. The instance is cached on the
 * module so warm invocations skip the Nest bootstrap entirely.
 */
let cachedExpress: ((req: Request, res: Response) => void) | null = null;

async function bootstrapExpress(): Promise<(req: Request, res: Response) => void> {
  const adapter = new ExpressAdapter();
  const app = await NestFactory.create(AppModule, adapter);

  applyAppConfig(app);

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Brand Commerce API')
    .setVersion('1.0')
    .addTag('products')
    .addTag('health')
    .build();
  SwaggerModule.setup('docs', app, SwaggerModule.createDocument(app, swaggerConfig));

  app.enableShutdownHooks();

  await app.init();

  new Logger('Bootstrap').log(
    `Brand Commerce API (serverless) initialised (prefix /${API_PREFIX}, docs at /docs)`,
  );

  const express = adapter.getInstance() as unknown;
  return express as (req: Request, res: Response) => void;
}

export default async function handler(req: Request, res: Response): Promise<void> {
  if (!cachedExpress) {
    cachedExpress = await bootstrapExpress();
  }
  cachedExpress(req, res);
}
