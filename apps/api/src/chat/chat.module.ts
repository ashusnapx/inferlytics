import { Module } from '@nestjs/common';
import { ChatController } from './chat.controller';
import { ChatService } from './chat.service';
import { ProviderModule } from '../providers/provider.module';

@Module({
  imports: [ProviderModule],
  controllers: [ChatController],
  providers: [ChatService],
})
export class ChatModule {}
