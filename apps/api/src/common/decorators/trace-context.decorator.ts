import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { TraceContext } from '@inferlytics/shared';

export const GetTraceContext = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): TraceContext | undefined => {
    const request = ctx.switchToHttp().getRequest();
    return request.traceContext;
  },
);
