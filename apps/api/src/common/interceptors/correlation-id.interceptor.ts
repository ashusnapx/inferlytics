import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable } from 'rxjs';
import { v4 as uuidv4 } from 'uuid';

export const CORRELATION_ID_HEADER = 'x-correlation-id';

@Injectable()
export class CorrelationIdInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    
    let correlationId = request.headers[CORRELATION_ID_HEADER];
    if (!correlationId) {
      correlationId = uuidv4();
      request.headers[CORRELATION_ID_HEADER] = correlationId;
    }
    
    // Make correlationId available on the request object for easy access
    request.correlationId = correlationId;

    const response = context.switchToHttp().getResponse();
    // Add it to response headers, handling standard Express response
    if (response && typeof response.setHeader === 'function') {
      response.setHeader(CORRELATION_ID_HEADER, correlationId);
    }

    return next.handle();
  }
}
