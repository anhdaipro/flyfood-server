import { BaseResponse } from '@common/dto';
import {
    ExceptionFilter,
    Catch,
    ArgumentsHost,
    HttpException,
    HttpStatus,
    BadRequestException,
  } from '@nestjs/common';
  import { Request, Response } from 'express';

  
  @Catch()
  export class HttpExceptionFilter implements ExceptionFilter {
    catch(exception: unknown, host: ArgumentsHost) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse<Response>();

        let status: HttpStatus;
        let message: string;
        let data: unknown;
        if (exception instanceof BadRequestException) {
            status = exception.getStatus();
            const res = exception.getResponse() as any;

                if (Array.isArray(res.message)) {
                message = res.message.join(', '); // lỗi xuống dòng
                } else {
                message = res.message || exception.message;
                }
            } else if (exception instanceof HttpException) {
                status = exception.getResponse()?.['status'] || exception.getStatus();
                message = exception.message || 'Error!';
                data = exception.getResponse()?.['data'];
            } else {
                console.error(exception);

                status = HttpStatus.INTERNAL_SERVER_ERROR;
                message = (exception as Error)?.message || 'Internal Server Error!';
            }

        const res = new BaseResponse({
            status: status,
            message: message,
            data: data,
        });
        const contextType = host.getType();
        if (contextType == 'http') {
            return response.status(HttpStatus.OK).json(res);
        } else if (contextType == 'rpc') {
            return res;
        }
    }
  }