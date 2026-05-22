-- Enable vector extension for semantic analysis of logs
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "vector";

-- Setup custom performance and log analysis indexes
CREATE INDEX IF NOT EXISTS idx_inference_logs_fast_kpi 
ON inference_logs (status, created_at, cost_estimate, total_tokens);
