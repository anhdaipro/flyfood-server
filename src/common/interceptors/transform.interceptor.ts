import {
    Injectable,
    NestInterceptor,
    ExecutionContext,
    CallHandler,
    HttpStatus,
  } from '@nestjs/common';
  import { Observable } from 'rxjs';
  import { map } from 'rxjs/operators';
  import { BaseResponse } from '../dto/base-response.dto';
  
  @Injectable()
  export class TransformInterceptor<T> implements NestInterceptor<T, BaseResponse> {
    intercept(context: ExecutionContext, next: CallHandler): Observable<BaseResponse> {
      return next.handle().pipe(
        map(data => {
          // Don't transform if already in correct format
          if (data && typeof data === 'object' && 'success' in data) {
            return data;
          }
  
          return new BaseResponse({status:HttpStatus.OK, message:'Success', data});
        }),
      );
    }
  }