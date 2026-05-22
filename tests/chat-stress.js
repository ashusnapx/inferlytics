import http from 'k6/http';
import { check, sleep } from 'k6';
import { uuidv4 } from 'https://jslib.k6.io/k6-utils/1.4.0/index.js';

export const options = {
  stages: [
    { duration: '15s', target: 20 },  // Ramp-up to 20 virtual users
    { duration: '30s', target: 50 },  // Maintain 50 virtual users
    { duration: '15s', target: 0 },   // Ramp-down to 0
  ],
  thresholds: {
    http_req_failed: ['rate<0.01'],    // Less than 1% errors
    http_req_duration: ['p(95)<2000'], // Streaming requests should complete within 2s (latency of stream completion)
  },
};

export default function () {
  const sessionId = uuidv4();

  // 1. Create a Conversation
  const createPayload = JSON.stringify({
    sessionId: sessionId,
    title: 'Load Test Chat Session',
  });

  const createParams = {
    headers: {
      'Content-Type': 'application/json',
    },
  };

  const createRes = http.post('http://localhost:4000/api/v1/chat/conversations', createPayload, createParams);

  const isCreated = check(createRes, {
    'create: status is 201': (r) => r.status === 201,
    'create: success is true': (r) => {
      try {
        const body = JSON.parse(r.body);
        return body.success === true;
      } catch (e) {
        return false;
      }
    },
  });

  if (!isCreated) {
    sleep(1);
    return;
  }

  const conversationId = JSON.parse(createRes.body).data.id;

  // 2. Stream a Message response via GET SSE (EventSource endpoint)
  const content = 'Explain distributed tracing and why it is useful in microservices.';
  const streamUrl = `http://localhost:4000/api/v1/chat/conversations/${conversationId}/stream?content=${encodeURIComponent(content)}&model=gemini-2.5-flash&provider=gemini`;

  // Use a longer timeout because SSE streams can take time
  const streamParams = {
    timeout: '15s',
  };

  const streamRes = http.get(streamUrl, streamParams);

  check(streamRes, {
    'stream: status is 200': (r) => r.status === 200,
    'stream: is event-stream': (r) => r.headers['Content-Type'] && r.headers['Content-Type'].includes('text/event-stream'),
    'stream: has complete marker': (r) => r.body && r.body.includes('"done":true'),
  });

  sleep(1); // Sleep for 1 second between virtual user loops
}
