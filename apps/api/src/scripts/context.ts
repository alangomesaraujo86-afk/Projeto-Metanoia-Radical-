import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module.js';

export const createContext = () => NestFactory.createApplicationContext(AppModule, { logger: ['error', 'warn'] });
