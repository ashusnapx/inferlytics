import { z } from 'zod';

export const CreateConversationSchema = z.object({
  title: z.string().optional(),
  sessionId: z.string().uuid(),
});

export type CreateConversationDto = z.infer<typeof CreateConversationSchema>;
