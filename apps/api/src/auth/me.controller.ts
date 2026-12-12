import { Controller, Get } from '@nestjs/common';
import { AllowWithoutMfa, User, type CurrentUser } from './decorators.js';
import { can, type Permission } from './permissions.js';

const ALL: Permission[] = ['read', 'catalog:write', 'stock:write', 'team:manage', 'audit:read'];

@Controller('me')
export class MeController {
  @Get()
  @AllowWithoutMfa()
  me(@User() { id, name, email, role, twoFactorEnabled }: CurrentUser) {
    return { id, name, email, role, twoFactorEnabled, permissions: ALL.filter((permission) => can(role, permission)) };
  }
}
