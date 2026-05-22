import { Injectable } from '@nestjs/common';
import { Subject, Observable } from 'rxjs';
import { InferenceEventDto } from '../ingestion/dto/inference-event.dto';

@Injectable()
export class ActivityService {
  private readonly activitySubject = new Subject<InferenceEventDto>();

  // This should ideally be backed by Redis PubSub if running multiple instances
  emitActivity(event: InferenceEventDto) {
    this.activitySubject.next(event);
  }

  getActivityStream(): Observable<InferenceEventDto> {
    return this.activitySubject.asObservable();
  }
}
