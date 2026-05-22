import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { ProviderFactory } from '../providers/provider.factory';
import { CreateConversationDto } from './dto/create-conversation.dto';
import { CreateMessageDto } from './dto/create-message.dto';
import { ProviderName, TraceContext } from '@inferlytics/shared';
import { ConfigService } from '../config/config.service';

@Injectable()
export class ChatService {
  private readonly logger = new Logger(ChatService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly providerFactory: ProviderFactory,
    private readonly config: ConfigService,
  ) {}

  async createConversation(dto: CreateConversationDto) {
    return this.prisma.conversation.create({
      data: {
        sessionId: dto.sessionId,
        title: dto.title || 'New Conversation',
      },
    });
  }

  async getConversation(id: string) {
    const conv = await this.prisma.conversation.findUnique({
      where: { id },
      include: { messages: { orderBy: { createdAt: 'asc' } } },
    });
    if (!conv) throw new NotFoundException('Conversation not found');
    return conv;
  }

  async getConversations(sessionId: string) {
    return this.prisma.conversation.findMany({
      where: { sessionId, isArchived: false },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async generateResponseStream(
    conversationId: string,
    dto: CreateMessageDto,
    traceContext?: TraceContext
  ) {
    const conv = await this.getConversation(conversationId);
    
    // Save user message
    await this.prisma.message.create({
      data: {
        conversationId,
        role: 'user',
        content: dto.content,
      },
    });

    const preferredProvider = dto.provider || this.config.get('DEFAULT_PROVIDER') as ProviderName;
    const model = dto.model || this.config.get('DEFAULT_MODEL');

    const { provider, isFallback } = await this.providerFactory.getHealthyProvider(preferredProvider);
    const pName = provider.name;

    // Convert to InferenceParams format
    const messages = conv.messages.map(m => ({ role: m.role as any, content: m.content }));
    messages.push({ role: 'user', content: dto.content });

    try {
      // In a real implementation we would also publish the request event to the ingestion pipeline here 
      // via an injected IngestionService, but keeping it focused for now.
      
      const stream = provider.generateStream({
        conversationId,
        provider: pName,
        model,
        messages,
        traceContext,
      });
      
      return { stream, provider: pName, model, isFallback };
    } catch (err) {
      this.providerFactory.recordFailure(pName);
      throw err;
    }
  }

  async saveAssistantMessage(conversationId: string, content: string, model: string) {
    await this.prisma.message.create({
      data: {
        conversationId,
        role: 'assistant',
        content,
        model,
      },
    });

    await this.prisma.conversation.update({
      where: { id: conversationId },
      data: { 
        updatedAt: new Date(),
        messageCount: { increment: 2 } // user + assistant
      },
    });
  }
}
