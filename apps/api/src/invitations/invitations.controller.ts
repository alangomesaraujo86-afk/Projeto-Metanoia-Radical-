import { Body, Controller, Delete, Get, HttpCode, Param, Post, Req, UseGuards } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import type { Request } from 'express';
import { z } from 'zod';
import { Public, RequirePermission, User, requestNetwork, type CurrentUser } from '../auth/decorators.js';
import { ROLES } from '../auth/permissions.js';
import { email, objectId, password } from '../common/schemas.js';
import { ZodPipe } from '../common/zod.pipe.js';
import { InvitationsService } from './invitations.service.js';

const create = z.object({ name: z.string().trim().min(2).max(80), email, role: z.enum(ROLES) });
const lookup = z.object({ token: z.string().min(20).max(100) });
const accept = lookup.extend({ password });
const id = new ZodPipe(objectId);

@Controller('invitations')
@RequirePermission('team:manage')
export class InvitationsController {
  constructor(private readonly invitations: InvitationsService) {}

  @Get()
  list() {
    return this.invitations.list();
  }

  @Post()
  create(@User() actor: CurrentUser, @Body(new ZodPipe(create)) body: z.output<typeof create>) {
    return this.invitations.create(actor, body);
  }

  @Post(':id/resend')
  resend(@User() actor: CurrentUser, @Param('id', id) invitationId: string) {
    return this.invitations.resend(actor, invitationId);
  }

  @Delete(':id')
  @HttpCode(204)
  revoke(@User() actor: CurrentUser, @Param('id', id) invitationId: string) {
    return this.invitations.revoke(actor, invitationId);
  }
}

/** Rotas usadas por quem ainda não tem conta. */
@Controller('public/invitations')
@Public()
@UseGuards(ThrottlerGuard)
export class PublicInvitationsController {
  constructor(private readonly invitations: InvitationsService) {}

  @Post('lookup')
  @HttpCode(200)
  lookup(@Body(new ZodPipe(lookup)) body: z.output<typeof lookup>) {
    return this.invitations.lookup(body.token);
  }

  @Post('accept')
  @HttpCode(200)
  accept(@Req() request: Request, @Body(new ZodPipe(accept)) body: z.output<typeof accept>) {
    return this.invitations.accept(body.token, body.password, requestNetwork(request));
  }
}
