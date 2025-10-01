import express from 'express';
import { Webhooks } from '@octokit/webhooks';
import { Octokit } from '@octokit/rest';
import dotenv from 'dotenv';

import { CodeReviewService } from './services/code-review-service';
import { WebhookHandler } from './services/webhook-handler';
import { LLMService, LLMConfig } from './services/llm-service';

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

// Initialize GitHub clients
const octokit = new Octokit({
  auth: process.env.GITHUB_TOKEN,
});

const webhooks = new Webhooks({
  secret: process.env.WEBHOOK_SECRET!,
});

// Initialize services
const codeReviewService = new CodeReviewService(process.env.GITHUB_TOKEN!, new LLMService({
  apiKey: process.env.LLM_API_KEY!,
  baseURL: process.env.LLM_BASE_URL || 'https://api.openai.com/v1',
  model: process.env.LLM_MODEL || 'gpt-3.5-turbo',
}));
const webhookHandler = new WebhookHandler(codeReviewService);

// Webhook event handlers
webhooks.on('pull_request.opened', async (event) => {
  await webhookHandler.handlePullRequestOpened(event as any);
});
webhooks.on('pull_request.synchronize', async (event) => {
  await webhookHandler.handlePullRequestSynchronized(event as any);
});

// Express middleware
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Webhook endpoint
app.post('/webhooks', async (req, res) => {
  try {
    await webhooks.receive({
      id: req.headers['x-github-delivery'] as string,
      name: req.headers['x-github-event'] as any,
      signature: req.headers['x-hub-signature-256'] as string,
      payload: req.body,
    } as any);
    res.status(200).send('OK');
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(500).send('Internal Server Error');
  }
});

// Start server
app.listen(port, () => {
  console.log(`🤖 GitHub Code Review Bot listening on port ${port}`);
  console.log(`📋 Health check: http://localhost:${port}/health`);
});

export default app;