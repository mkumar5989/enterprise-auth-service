import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { DataSource } from 'typeorm';
import { RedisService } from '../redis/redis.service';
@ApiTags('health') @Controller('health')
export class HealthController {
  constructor(private readonly db: DataSource, private readonly redis: RedisService) {}
  @Get() async check() {
    await this.db.query('SELECT 1');
    const redis = await this.redis.client.ping();
    return { status:'ok', postgres:'ok', redis: redis === 'PONG' ? 'ok' : 'down', timestamp:new Date().toISOString() };
  }
}
