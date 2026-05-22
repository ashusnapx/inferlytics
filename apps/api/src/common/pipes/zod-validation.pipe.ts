import { PipeTransform, Injectable, ArgumentMetadata } from '@nestjs/common';
import { ZodSchema } from 'zod';

@Injectable()
export class ZodValidationPipe implements PipeTransform {
  constructor(private schema?: ZodSchema<any>) {}

  transform(value: any, metadata: ArgumentMetadata) {
    if (!this.schema) return value;
    
    // We parse and throw ZodError if invalid.
    // The GlobalExceptionFilter will catch it and format it correctly.
    return this.schema.parse(value);
  }
}
