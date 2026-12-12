import { Catch, HttpException, Logger, type ArgumentsHost, type ExceptionFilter } from '@nestjs/common';
import type { Response } from 'express';
import { DomainError } from './domain-error.js';

@Catch()
export class AppExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger('Erro');

  catch(error: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    const { status, message } = this.describe(error);
    response.status(status).json({ message });
  }

  private describe(error: unknown): { status: number; message: string } {
    if (error instanceof DomainError) return { status: error.status, message: error.message };
    if (error instanceof HttpException) {
      const status = error.getStatus();
      if (status === 429) return { status, message: 'Muitas tentativas. Aguarde um minuto.' };
      return { status, message: error.message };
    }
    if ((error as { code?: number }).code === 11000) {
      return { status: 409, message: 'Já existe um registro com esses dados (nome, código ou SKU).' };
    }
    this.logger.error(error instanceof Error ? error.stack : error);
    return { status: 500, message: 'Algo deu errado. Tente novamente.' };
  }
}
