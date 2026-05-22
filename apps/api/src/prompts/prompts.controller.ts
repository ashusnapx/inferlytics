import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { PromptsService } from './prompts.service';

@ApiTags('Prompts')
@Controller('prompts')
export class PromptsController {
  constructor(private readonly promptsService: PromptsService) {}

  @Get()
  @ApiOperation({ summary: 'List all prompt templates' })
  async getPrompts() {
    const data = await this.promptsService.getPrompts();
    return { success: true, data };
  }

  @Post()
  @ApiOperation({ summary: 'Create a new prompt template' })
  async createPrompt(@Body() body: { name: string; content: string; description?: string }) {
    const data = await this.promptsService.createPrompt(body.name, body.content, body.description);
    return { success: true, data };
  }

  @Post(':id/versions')
  @ApiOperation({ summary: 'Create a new version for a prompt template' })
  async createVersion(@Param('id') id: string, @Body() body: { content: string }) {
    const data = await this.promptsService.createVersion(id, body.content);
    return { success: true, data };
  }
}
