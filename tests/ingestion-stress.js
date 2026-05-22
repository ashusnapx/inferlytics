import http from 'k6/http';
import { check, sleep } from 'k6';
import { uuidv4 } from 'https://jslib.k6.io/k6-utils/1.4.0/index.js';

export const options = {
  stages: [
    { duration: '15s', target: 50 },  // Ramp-up to 50 virtual users
    { duration: '30s', target: 200 }, // Ramp-up to 200 virtual users
    { duration: '30s', target: 500 }, // Spike to 500 virtual users
    { duration: '15s', target: 0 },   // Ramp-down to 0
  ],
  thresholds: {
    http_req_failed: ['rate<0.01'],    // Less than 1% errors
    http_req_duration: ['p(95)<300'],  // 95% of requests must complete within 300ms
  },
};

const providers = ['gemini', 'openai', 'anthropic'];
const models = {
  gemini: ['gemini-2.5-flash', 'gemini-2.5-pro'],
  openai: ['gpt-4o', 'gpt-4o-mini'],
  anthropic: ['claude-3-5-sonnet', 'claude-3-haiku'],
};

export default function () {
  const provider = providers[Math.floor(Math.random() * providers.length)];
  const modelList = models[provider];
  const model = modelList[Math.floor(Math.random() * modelList.length)];
  
  const inputTokens = Math.floor(Math.random() * 1000) + 100;
  const outputTokens = Math.floor(Math.random() * 2000) + 200;
  const totalTokens = inputTokens + outputTokens;
  
  const payload = JSON.stringify({
    version: 'v1',
    requestId: uuidv4(),
    traceId: uuidv4(),
    spanId: uuidv4(),
    provider: provider,
    model: model,
    status: 'COMPLETED',
    latencyMs: Math.floor(Math.random() * 800) + 200,
    inputTokens: inputTokens,
    outputTokens: outputTokens,
    totalTokens: totalTokens,
    costEstimate: totalTokens * 0.000002,
    streaming: Math.random() > 0.5,
    streamingDurationMs: Math.floor(Math.random() * 500) + 100,
    timeToFirstTokenMs: Math.floor(Math.random() * 100) + 50,
    retryCount: 0,
    fallbackUsed: false,
    sampled: true,
    inputPreview: 'Hello, how can I use distributed tracing in my application?',
    outputPreview: 'To use distributed tracing, you should propagate traceId and spanId across service boundaries.',
    createdAt: new Date().toISOString(),
    metadata: {
      environment: 'production',
      tier: 'premium',
      sdk_version: '1.0.0'
    }
  });

  const params = {
    headers: {
      'Content-Type': 'application/json',
    },
  };

  const res = http.post('http://localhost:4000/api/v1/ingest', payload, params);

  check(res, {
    'is status 202': (r) => r.status === 202,
    'success is true': (r) => {
      try {
        const body = JSON.parse(r.body);
        return body.success === true;
      } catch (e) {
        return false;
      }
    }
  });

  sleep(0.1); // Small delay to control request rate per VU
}
