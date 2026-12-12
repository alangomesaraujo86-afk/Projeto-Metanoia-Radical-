import { Controller, Get, Query } from '@nestjs/common';
import { z } from 'zod';
import { RequirePermission } from '../auth/decorators.js';
import { isoDay, pageQuery } from '../common/schemas.js';
import { ZodPipe } from '../common/zod.pipe.js';
import { AuditService } from './audit.service.js';

const query = z.object({
  category: z.enum(['auth', 'invitation', 'user', 'product', 'stock', 'export']).optional(),
  search: z.string().trim().max(80).optional(),
  from: isoDay.optional(),
  to: isoDay.optional(),
  ...pageQuery,
});

@Controller('audit')
@RequirePermission('audit:read')
export class AuditController {
  constructor(private readonly audit: AuditService) {}

  @Get()
  list(@Query(new ZodPipe(query)) filter: z.output<typeof query>) {
    return this.audit.list(filter);
  }
}
