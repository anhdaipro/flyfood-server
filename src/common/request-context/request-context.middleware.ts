// src/common/request-context/request-context.middleware.ts
import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { RequestContextService } from './request-context.service';
import { RedisClientService } from 'src/redis-client/redis-client.service';

@Injectable()
export class RequestContextMiddleware implements NestMiddleware {
  constructor(
    private readonly ctx: RequestContextService,
    private readonly redisClientService: RedisClientService
) {}
    
  async use(req: Request, res: Response, next: NextFunction) {
    // req.user được gán bởi JwtAuthGuard
    
    const token = req.headers['authorization']?.replace('Bearer ', '');
    if(!token) return next();
    console.log(token)
    const stored = await this.redisClientService.get(`ACCESS_TOKEN:${token}`)
    console.log(stored)
    if(!stored) return next();
    const userData = JSON.parse(stored);
    console.log('ffff',userData)
    const { user_id } = userData;
    this.ctx.run(
      {
        user_id,
        token,
        ip: req.ip,
        user_agent: req.headers['user-agent'],
      },
      () => next(),
    );
  }
}
