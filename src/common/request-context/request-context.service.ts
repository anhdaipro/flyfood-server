// src/common/request-context/request-context.service.ts
import { Injectable } from '@nestjs/common';
import { AsyncLocalStorage } from 'async_hooks';

interface Context {
  user_id?: number;
  ip?: string;
  user_agent?: string;
  token?: string;
}

@Injectable()
export class RequestContextService {
  private als = new AsyncLocalStorage<Context>();

  run(context: Context, callback: () => any) {
    return this.als.run(context, callback);
  }

  get userId(): number | undefined {
    return this.als.getStore()?.user_id;
  }

  get ip(): string | undefined {
    return this.als.getStore()?.ip;
  }

  get userAgent(): string | undefined {
    return this.als.getStore()?.user_agent;
  }

  get token(): string | undefined {
    return this.als.getStore()?.token;
  }
}
