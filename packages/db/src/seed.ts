// ============================================================
// Database Seed — Development Data
// ============================================================

import { PrismaClient } from '@prisma/client';
import { randomUUID } from 'crypto';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create sessions
  const session = await prisma.session.create({
    data: {
      id: randomUUID(),
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
      ipHash: 'a1b2c3d4e5f6',
      metadata: { source: 'seed' },
    },
  });
  console.log(`  ✓ Session: ${session.id}`);

  // Create conversations
  const conversations = await Promise.all([
    prisma.conversation.create({
      data: {
        title: 'Explain quantum computing',
        sessionId: session.id,
        messageCount: 4,
      },
    }),
    prisma.conversation.create({
      data: {
        title: 'Write a REST API in Go',
        sessionId: session.id,
        messageCount: 6,
      },
    }),
    prisma.conversation.create({
      data: {
        title: 'Debug memory leak in Node.js',
        sessionId: session.id,
        messageCount: 8,
      },
    }),
  ]);
  console.log(`  ✓ Conversations: ${conversations.length}`);

  // Create messages for first conversation
  const conv1 = conversations[0];
  await prisma.message.createMany({
    data: [
      { conversationId: conv1.id, role: 'user', content: 'Can you explain quantum computing in simple terms?', tokenCount: 12 },
      { conversationId: conv1.id, role: 'assistant', content: 'Quantum computing uses quantum bits (qubits) that can exist in multiple states simultaneously, unlike classical bits that are either 0 or 1. This property, called superposition, along with entanglement, allows quantum computers to process certain types of problems exponentially faster than classical computers.', tokenCount: 68, model: 'gemini-2.5-flash', latencyMs: 1200 },
      { conversationId: conv1.id, role: 'user', content: 'What are some real-world applications?', tokenCount: 8 },
      { conversationId: conv1.id, role: 'assistant', content: 'Key applications include: drug discovery and molecular simulation, cryptography and security, financial modeling and optimization, weather forecasting, supply chain optimization, and machine learning acceleration.', tokenCount: 45, model: 'gemini-2.5-flash', latencyMs: 890 },
    ],
  });
  console.log(`  ✓ Messages: seeded for conversation 1`);

  // Create inference logs with realistic distribution
  const statuses = ['COMPLETED', 'COMPLETED', 'COMPLETED', 'COMPLETED', 'COMPLETED',
                    'COMPLETED', 'COMPLETED', 'COMPLETED', 'FAILED', 'TIMEOUT'];
  const models = ['gemini-2.5-flash', 'gemini-2.5-flash', 'gemini-2.5-flash', 'gemini-2.5-pro'];
  const now = new Date();

  const inferenceData = [];
  for (let i = 0; i < 200; i++) {
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    const model = models[Math.floor(Math.random() * models.length)];
    const isStreaming = Math.random() > 0.3;
    const latency = status === 'COMPLETED'
      ? Math.floor(300 + Math.random() * 2000)
      : status === 'TIMEOUT' ? 30000 : Math.floor(100 + Math.random() * 500);
    const inputTokens = Math.floor(10 + Math.random() * 200);
    const outputTokens = status === 'COMPLETED' ? Math.floor(20 + Math.random() * 500) : 0;
    const costPerInput = model === 'gemini-2.5-pro' ? 0.00125 : 0.000075;
    const costPerOutput = model === 'gemini-2.5-pro' ? 0.005 : 0.0003;
    const cost = (inputTokens / 1000) * costPerInput + (outputTokens / 1000) * costPerOutput;

    // Spread logs over last 7 days
    const createdAt = new Date(now.getTime() - Math.random() * 7 * 24 * 60 * 60 * 1000);

    inferenceData.push({
      requestId: randomUUID(),
      traceId: randomUUID(),
      spanId: randomUUID(),
      conversationId: conversations[Math.floor(Math.random() * conversations.length)].id,
      sessionId: session.id,
      correlationId: randomUUID(),
      provider: 'gemini',
      model,
      status,
      statusChangedAt: createdAt,
      latencyMs: latency,
      streaming: isStreaming,
      streamingDurationMs: isStreaming ? latency + Math.floor(Math.random() * 500) : null,
      timeToFirstTokenMs: isStreaming ? Math.floor(100 + Math.random() * 400) : null,
      inputTokens,
      outputTokens,
      totalTokens: inputTokens + outputTokens,
      costEstimate: Math.round(cost * 1_000_000) / 1_000_000,
      retryCount: status === 'FAILED' ? Math.floor(Math.random() * 3) + 1 : 0,
      fallbackUsed: Math.random() > 0.95,
      fallbackProvider: Math.random() > 0.95 ? 'gemini' : null,
      errorType: status === 'FAILED' ? 'PROVIDER_ERROR' : status === 'TIMEOUT' ? 'TIMEOUT' : null,
      errorMessage: status === 'FAILED' ? 'Model temporarily unavailable' : status === 'TIMEOUT' ? 'Request exceeded 30s deadline' : null,
      inputPreview: 'Tell me about...',
      outputPreview: status === 'COMPLETED' ? 'Here is a detailed explanation...' : null,
      eventVersion: 'v1',
      sampled: true,
      createdAt,
    });
  }

  await prisma.inferenceLog.createMany({ data: inferenceData });
  console.log(`  ✓ Inference logs: ${inferenceData.length}`);

  // Create prompt templates
  const template = await prisma.promptTemplate.create({
    data: {
      name: 'general-assistant',
      description: 'General-purpose AI assistant prompt',
      currentVersion: 2,
    },
  });

  await prisma.promptVersion.createMany({
    data: [
      {
        templateId: template.id,
        version: 1,
        systemPrompt: 'You are a helpful AI assistant. Answer questions clearly and concisely.',
        temperature: 0.7,
        maxTokens: 2048,
        topP: 0.95,
        model: 'gemini-2.5-flash',
      },
      {
        templateId: template.id,
        version: 2,
        systemPrompt: 'You are Inferlytics AI, a knowledgeable and helpful assistant. Provide accurate, well-structured responses. Use markdown formatting when appropriate. Be concise but thorough.',
        temperature: 0.7,
        maxTokens: 4096,
        topP: 0.95,
        model: 'gemini-2.5-flash',
      },
    ],
  });
  console.log(`  ✓ Prompt templates: 1 (2 versions)`);

  console.log('\n✅ Seed complete!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
