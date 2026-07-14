import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLog } from './audit-log.entity';
@Injectable()
export class AuditService {
  constructor(@InjectRepository(AuditLog) private readonly repo: Repository<AuditLog>) {}
  async write(action: string, actorId: string | null, metadata: Record<string, unknown> = {}): Promise<void> {
    await this.repo.save(this.repo.create({ action, actorId, metadata }));
  }
}
