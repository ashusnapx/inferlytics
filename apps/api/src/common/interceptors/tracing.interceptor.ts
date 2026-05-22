import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable } from 'rxjs';
import { v4 as uuidv4 } from 'uuid';
import { TraceContext } from '@inferlytics/shared';

@Injectable()
export class TracingInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    
    const traceId = request.headers['x-trace-id'] || uuidv4();
    const spanId = uuidv4(); // Generate new span ID for this API request boundary
    const parentSpanId = request.headers['x-span-id'] || undefined;

    const traceContext: TraceContext = {
      traceId,
      spanId,
      parentSpanId,
    };

    request.traceContext = traceContext;

    const response = context.switchToHttp().getResponse();
    if (response && typeof response.setHeader === 'function') {
      response.setHeader('x-trace-id', traceId);
      response.setHeader('x-span-id', spanId);
    }

    return next.handle();
  }
}
