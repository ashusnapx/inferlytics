import { z } from 'zod';
import { ProviderName } from '@inferlytics/shared';

export const CreateMessageSchema = z.object({
  content: z.string().min(1, "Message content cannot be empty"),
  model: z.string().optional(),
  provider: z.nativeEnum(ProviderName).optional(),
  stream: z.boolean().optional().default(true),
});

export type CreateMessageDto = z.infer<typeof CreateMessageSchema>;
