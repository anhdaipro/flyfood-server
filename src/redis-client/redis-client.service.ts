import { InjectRedis } from '@nestjs-modules/ioredis';
import { Injectable } from '@nestjs/common';
import Redis from 'ioredis';

@Injectable()
export class RedisClientService{
  constructor(@InjectRedis() private readonly redis: Redis) {}
  async set(key: string, value: any, ttlSeconds?: number): Promise<'OK' | null> {
    if (ttlSeconds) {
      return this.redis.set(key, JSON.stringify(value), 'EX', ttlSeconds);
    }
    return this.redis.set(key, JSON.stringify(value));
  }

  async get<T = any>(key: string): Promise<T | null> {
    const result = await this.redis.get(key);
    return result ? (JSON.parse(result) as T) : null;
  }

  async del(key: string): Promise<number> {
    return this.redis.del(key);
  }

  async exists(key: string): Promise<boolean> {
    return (await this.redis.exists(key)) === 1;
  }

  async incr(key: string): Promise<number> {
    return this.redis.incr(key);
  }

  async expire(key: string, ttlSeconds: number): Promise<boolean> {
    return (await this.redis.expire(key, ttlSeconds)) === 1;
  }
}
