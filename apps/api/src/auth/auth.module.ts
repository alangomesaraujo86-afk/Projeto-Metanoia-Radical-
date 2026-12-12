import { Global, Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { getConnectionToken } from '@nestjs/mongoose';
import { AuditService } from '../audit/audit.service.js';
import { MailService } from '../mail/mail.service.js';
import { createAuth } from './auth.factory.js';
import { AUTH } from './auth.token.js';
import { MeController } from './me.controller.js';
import { OriginGuard } from './origin.guard.js';
import { SessionGuard } from './session.guard.js';
import { UserDirectory } from './user-directory.js';

@Global()
@Module({
  controllers: [MeController],
  providers: [
    { provide: AUTH, inject: [getConnectionToken(), AuditService, MailService], useFactory: createAuth },
    UserDirectory,
    { provide: APP_GUARD, useClass: OriginGuard },
    { provide: APP_GUARD, useClass: SessionGuard },
  ],
  exports: [AUTH, UserDirectory],
})
export class AuthModule {}
