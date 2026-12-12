import 'reflect-metadata';
import { getServers, setServers } from 'node:dns';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { toNodeHandler } from 'better-auth/node';
import helmet from 'helmet';
import { AppModule } from './app.module.js';
import type { Auth } from './auth/auth.factory.js';
import { AUTH } from './auth/auth.token.js';
import { AppExceptionFilter } from './common/exception.filter.js';
import { env } from './config/env.js';

// Usa DNS público para resolver o endereço SRV do MongoDB Atlas.
setServers(['8.8.8.8', '1.1.1.1']);
console.log('DNS em uso:', getServers());

const app = await NestFactory.create<NestExpressApplication>(AppModule, { bodyParser: false });

app.set('trust proxy', 'loopback, uniquelocal');
app.use(helmet());
// O Better Auth lê o corpo bruto, por isso vem antes do parser de JSON.
app.getHttpAdapter().getInstance().all('/api/auth/{*path}', toNodeHandler(app.get<Auth>(AUTH)));
app.useBodyParser('json', { limit: '100kb' });
app.setGlobalPrefix('api');
app.useGlobalFilters(new AppExceptionFilter());
app.enableShutdownHooks();

await app.listen(env.API_PORT);
Logger.log(`API em http://localhost:${env.API_PORT}/api`, 'Início');