import { SetMetadata, createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';
import type { Actor } from '../audit/audit.service.js';
import type { Permission, Role } from './permissions.js';

export const IS_PUBLIC = 'auth:public';
export const ALLOW_WITHOUT_MFA = 'auth:without-mfa';
export const PERMISSION = 'auth:permission';

export const Public = () => SetMetadata(IS_PUBLIC, true);
export const AllowWithoutMfa = () => SetMetadata(ALLOW_WITHOUT_MFA, true);
export const RequirePermission = (permission: Permission) => SetMetadata(PERMISSION, permission);

export interface CurrentUser extends Actor {
  role: Role;
  active: boolean;
  twoFactorEnabled: boolean;
}

export type AuthenticatedRequest = Request & { user: CurrentUser };

export const User = createParamDecorator(
  (_: unknown, context: ExecutionContext) => context.switchToHttp().getRequest<AuthenticatedRequest>().user,
);

export const requestNetwork = (request: Request) => ({ ip: request.ip, userAgent: request.get('user-agent') });
