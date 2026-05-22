import { Controller, Post, Get, Body, Param, Sse, MessageEvent, Query, UsePipes } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { Observable } from 'rxjs';
import { ChatService } from './chat.service';
import { CreateConversationDto, CreateConversationSchema } from './dto/create-conversation.dto';
import { CreateMessageDto, CreateMessageSchema } from './dto/create-message.dto';
import { GetTraceContext } from '../common/decorators/trace-context.decorator';
import { TraceContext } from '@inferlytics/shared';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe';

@ApiTags('Chat')
@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post('conversations')
  @ApiOperation({ summary: 'Create a new conversation' })
  @UsePipes(new ZodValidationPipe(CreateConversationSchema))
  async createConversation(@Body() dto: CreateConversationDto) {
    const data = await this.chatService.createConversation(dto);
    return { success: true, data };
  }

  @Get('conversations')
  @ApiOperation({ summary: 'Get conversations for a session' })
  async getConversations(@Query('sessionId') sessionId: string) {
    const data = await this.chatService.getConversations(sessionId);
    return { success: true, data };
  }

  @Get('conversations/:id')
  @ApiOperation({ summary: 'Get a specific conversation' })
  async getConversation(@Param('id') id: string) {
    const data = await this.chatService.getConversation(id);
    return { success: true, data };
  }

  @Sse('conversations/:id/stream')
  @ApiOperation({ summary: 'Send a message and receive a streaming response via SSE' })
  async streamMessage(
    @Param('id') conversationId: string,
    @Query('content') content: string,
    @Query('model') model: string,
    @Query('provider') provider: any,
    @GetTraceContext() traceContext: TraceContext,
  ): Promise<Observable<MessageEvent>> {
    
    // Validate manually since it's a GET with query params for EventSource compatibility
    const dto = CreateMessageSchema.parse({
      content,
      model: model || undefined,
      provider: provider || undefined,
    });

    const { stream, provider: pName, model: mName } = await this.chatService.generateResponseStream(
      conversationId,
      dto,
      traceContext,
    );

    return new Observable((subscriber) => {
      let fullContent = '';
      
      (async () => {
        try {
          for await (const chunk of stream) {
            if (chunk.content) {
              fullContent += chunk.content;
              subscriber.next({ data: { content: chunk.content, done: false } });
            }
          }
          
          await this.chatService.saveAssistantMessage(conversationId, fullContent, mName);
          
          subscriber.next({ data: { content: '', done: true } });
          subscriber.complete();
        } catch (err: any) {
          subscriber.next({ data: { error: err.message || 'Stream failed', done: true } });
          subscriber.complete();
        }
      })();
    });
  }
}
