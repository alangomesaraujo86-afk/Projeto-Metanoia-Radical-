import { ForbiddenException, Injectable, type CanActivate, type ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';
import { env } from '../config/env.js';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/** Proteção contra CSRF: escrita só é aceita vinda do próprio frontend. */
@Injectable()
export class OriginGuard implements CanActivate {
  private readonly allowed = new URL(env.WEB_URL).origin;

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    if (SAFE_METHODS.has(request.method) || request.get('origin') === this.allowed) return true;
    throw new ForbiddenException('Origem não permitida.');
  }
}
