import { ExceptionFilter, Catch, ArgumentsHost, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { ApiErrorResponse } from '@inferlytics/shared';
import { ZodError } from 'zod';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    const request = ctx.getRequest();

    const correlationId = request.correlationId;
    const traceId = request.traceContext?.traceId;

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';
    let code = 'INTERNAL_ERROR';
    let details: any = undefined;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse: any = exception.getResponse();
      message = exceptionResponse.message || exception.message;
      code = exceptionResponse.error || 'HTTP_ERROR';
    } else if (exception instanceof ZodError) {
      status = HttpStatus.BAD_REQUEST;
      message = 'Validation failed';
      code = 'VALIDATION_ERROR';
      details = exception.errors;
    } else if (exception instanceof Error) {
      message = exception.message;
    }

    const errorResponse: ApiErrorResponse = {
      success: false,
      error: {
        code,
        message,
        details,
      },
      meta: {
        requestId: correlationId,
        traceId,
        timestamp: new Date().toISOString(),
      },
    };

    // Only log 500s as errors, others as warnings
    if (status >= 500) {
      this.logger.error({ err: exception, correlationId, traceId }, `[${status}] ${message}`);
    } else {
      this.logger.warn({ err: exception, correlationId, traceId }, `[${status}] ${message}`);
    }

    response.status(status).json(errorResponse);
  }
}
