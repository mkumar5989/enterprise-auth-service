import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, RedisClientType } from 'redis';
@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  readonly client: RedisClientType;
  constructor(config: ConfigService) { this.client = createClient({ url: config.getOrThrow('REDIS_URL') }); }
  async onModuleInit(): Promise<void> { this.client.on('error', console.error); await this.client.connect(); }
  async onModuleDestroy(): Promise<void> { if (this.client.isOpen) await this.client.quit(); }
}
