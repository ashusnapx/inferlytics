import { Injectable, Logger } from '@nestjs/common';
import { configSchema, Config } from './config.schema';

@Injectable()
export class ConfigService {
  private readonly config: Config;
  private readonly logger = new Logger(ConfigService.name);

  constructor() {
    const result = configSchema.safeParse(process.env);
    
    if (!result.success) {
      this.logger.error('❌ Invalid environment configuration:', result.error.format());
      throw new Error('Invalid environment configuration');
    }
    
    this.config = result.data;
    this.logger.log('✅ Environment configuration loaded');
  }

  get<K extends keyof Config>(key: K): Config[K] {
    return this.config[key];
  }
}
