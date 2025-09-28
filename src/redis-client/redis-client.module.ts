import { Global, Module } from '@nestjs/common';
import { RedisClientService } from './redis-client.service';
import { RedisModule  } from '@nestjs-modules/ioredis';
@Global()
@Module({
    imports: [
    RedisModule.forRootAsync({
      useFactory: () => ({
        type: 'single',
        url: 'redis://localhost:6379',
      }),
    }),
  ],
    providers: [RedisClientService],
    exports: [RedisClientService],
})
export class RedisClientModule {}
