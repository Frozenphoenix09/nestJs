import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import type { Request, Response } from 'express';

type ErrorResponseBody = {
  statusCode: number;
  message: string;
  errors?: unknown;
};

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const payload =
      exception instanceof HttpException
        ? exception.getResponse()
        : { message: 'Internal server error' };

    const normalized: ErrorResponseBody =
      typeof payload === 'string'
        ? { statusCode: status, message: payload }
        : {
            statusCode: status,
            message:
              typeof (payload as { message?: unknown }).message === 'string'
                ? (payload as { message: string }).message
                : 'Request failed',
            errors: (payload as { errors?: unknown }).errors,
          };

    response.status(status).json({
      statusCode: normalized.statusCode,
      message: normalized.message,
      errors: normalized.errors,
      path: request.url,
      timestamp: new Date().toISOString(),
    });
  }
}
