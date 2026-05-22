import { CallHandler, ExecutionContext, Injectable, NestInterceptor, Logger } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const { method, url, correlationId, traceContext } = request;
    const userAgent = request.get('user-agent') || '';
    const ip = request.ip;

    const now = Date.now();

    return next.handle().pipe(
      tap({
        next: () => {
          const response = context.switchToHttp().getResponse();
          const delay = Date.now() - now;
          this.logger.log(
            {
              req: { method, url, userAgent, ip },
              res: { statusCode: response.statusCode },
              responseTime: delay,
              correlationId,
              traceId: traceContext?.traceId,
            },
            `${method} ${url} ${response.statusCode} - ${delay}ms`
          );
        },
        error: (error) => {
          const delay = Date.now() - now;
          this.logger.error(
            {
              req: { method, url, userAgent, ip },
              err: error,
              responseTime: delay,
              correlationId,
              traceId: traceContext?.traceId,
            },
            `${method} ${url} - FAILED - ${delay}ms`
          );
        },
      }),
    );
  }
}
