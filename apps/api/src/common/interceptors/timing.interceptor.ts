import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable()
export class TimingInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const now = performance.now();
    return next.handle().pipe(
      tap(() => {
        const response = context.switchToHttp().getResponse();
        if (response && typeof response.setHeader === 'function') {
          const time = performance.now() - now;
          response.setHeader('X-Response-Time', `${time.toFixed(2)}ms`);
        }
      }),
    );
  }
}
