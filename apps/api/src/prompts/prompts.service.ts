import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class PromptsService {
  constructor(private readonly prisma: PrismaService) {}

  async createPrompt(name: string, content: string, description?: string) {
    // Creates a new prompt template and its v1
    const prompt = await this.prisma.promptTemplate.create({
      data: {
        name,
        description,
        currentVersion: 1,
        versions: {
          create: {
            version: 1,
            systemPrompt: content,
          }
        }
      },
      include: { versions: true }
    });
    return prompt;
  }

  async createVersion(templateId: string, content: string) {
    const latest = await this.prisma.promptVersion.findFirst({
      where: { templateId },
      orderBy: { version: 'desc' }
    });
    
    if (!latest) throw new NotFoundException('Prompt template not found');

    const nextVersion = latest.version + 1;

    return this.prisma.$transaction(async (tx) => {
      const newVersion = await tx.promptVersion.create({
        data: {
          templateId,
          version: nextVersion,
          systemPrompt: content,
        }
      });

      await tx.promptTemplate.update({
        where: { id: templateId },
        data: { currentVersion: nextVersion }
      });

      return newVersion;
    });
  }

  async getPrompts() {
    return this.prisma.promptTemplate.findMany({
      include: {
        versions: true
      }
    });
  }
}
