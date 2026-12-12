import { ForbiddenException, Inject, Injectable, UnauthorizedException, type CanActivate, type ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { fromNodeHeaders } from 'better-auth/node';
import type { Auth } from './auth.factory.js';
import { AUTH } from './auth.token.js';
import { ALLOW_WITHOUT_MFA, IS_PUBLIC, PERMISSION, requestNetwork, type AuthenticatedRequest } from './decorators.js';
import { can, type Permission, type Role } from './permissions.js';

/** Negado por padrão: toda rota exige sessão, MFA ativo e permissão de leitura. */
@Injectable()
export class SessionGuard implements CanActivate {
  constructor(
    @Inject(AUTH) private readonly auth: Auth,
    @Inject(Reflector) private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    if (this.metadata<boolean>(IS_PUBLIC, context)) return true;

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const result = await this.auth.api.getSession({ headers: fromNodeHeaders(request.headers) });
    if (!result) throw new UnauthorizedException('Sessão expirada. Entre novamente.');

    const { id, name, email } = result.user;
    const role = result.user.role as Role;
    const active = result.user.active !== false;
    const twoFactorEnabled = Boolean(result.user.twoFactorEnabled);
    if (!active) throw new ForbiddenException('Acesso desativado.');

    request.user = { id, name, email, role, active, twoFactorEnabled, ...requestNetwork(request) };

    if (this.metadata<boolean>(ALLOW_WITHOUT_MFA, context)) return true;
    if (!twoFactorEnabled) throw new ForbiddenException('Ative a verificação em duas etapas para continuar.');

    const permission = this.metadata<Permission>(PERMISSION, context) ?? 'read';
    if (!can(role, permission)) throw new ForbiddenException('Seu perfil não permite essa ação.');
    return true;
  }

  private metadata<T>(key: string, context: ExecutionContext): T | undefined {
    return this.reflector.getAllAndOverride<T>(key, [context.getHandler(), context.getClass()]);
  }
}
