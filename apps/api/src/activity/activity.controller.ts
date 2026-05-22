import { Controller, Sse, MessageEvent } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ActivityService } from './activity.service';

@ApiTags('Activity')
@Controller('activity')
export class ActivityController {
  constructor(private readonly activityService: ActivityService) {}

  @Sse('stream')
  @ApiOperation({ summary: 'Real-time SSE stream of inference activity' })
  streamActivity(): Observable<MessageEvent> {
    return this.activityService.getActivityStream().pipe(
      map(event => ({
        data: event,
      }))
    );
  }
}
