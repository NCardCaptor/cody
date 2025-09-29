import * as core from '@actions/core';
import * as github from '@actions/github';
import { Octokit } from '@octokit/rest';
import { CodeReviewService } from './services/code-review-service';
import { LLMService, LLMConfig } from './services/llm-service';
import { RuleConfig } from './rules/registry/rule-registry';
import { PullRequestContext } from './types';

async function run(): Promise<void> {
  try {
    // Get inputs
    const githubToken = core.getInput('github-token', { required: true });
    const llmApiKey = core.getInput('llm-api-key', { required: true });
    const llmBaseUrl = core.getInput('llm-base-url') || 'https://api.openai.com/v1';
    const llmModel = core.getInput('llm-model') || 'gpt-3.5-turbo';
    const rulesConfigInput = core.getInput('rules-config') || '{}';
    const filePatterns = core.getInput('file-patterns').split(',').map(p => p.trim());
    const excludePatterns = core.getInput('exclude-patterns').split(',').map(p => p.trim());

    console.log('🤖 CODY - AI Code Review Bot starting...');

    // Validate we're in a pull request context
    if (!github.context.payload.pull_request) {
      core.setFailed('This action can only be run on pull request events');
      return;
    }

    // Parse rules configuration
    let rulesConfig: RuleConfig | undefined;
    try {
      const parsedConfig = JSON.parse(rulesConfigInput);
      if (Object.keys(parsedConfig).length > 0) {
        rulesConfig = parsedConfig;
      }
    } catch (error) {
      core.warning(`Invalid rules-config JSON: ${error}. Using defaults.`);
    }

    // Initialize services
    const llmService = new LLMService({
      apiKey: llmApiKey,
      baseURL: llmBaseUrl,
      model: llmModel,
    });

    const codeReviewService = new CodeReviewService(githubToken, llmService, rulesConfig);

    // Extract pull request context from GitHub Actions environment
    const context: PullRequestContext = {
      owner: github.context.repo.owner,
      repo: github.context.repo.repo,
      pull_number: github.context.payload.pull_request.number,
      head_sha: github.context.payload.pull_request.head.sha,
      base_sha: github.context.payload.pull_request.base.sha,
    };

    console.log(`🔍 Reviewing PR #${context.pull_number} in ${context.owner}/${context.repo}`);
    console.log(`📝 File patterns: ${filePatterns.join(', ')}`);
    console.log(`🚫 Exclude patterns: ${excludePatterns.join(', ')}`);

    // Set file filtering configuration
    if (filePatterns.length > 0) {
      codeReviewService.setFilePatterns(filePatterns, excludePatterns);
    }

    // Perform the code review
    await codeReviewService.reviewPullRequest(context);

    console.log('✅ Code review completed successfully');
    core.setOutput('status', 'completed');

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error('❌ Action failed:', errorMessage);
    core.setFailed(errorMessage);
  }
}

// Only run if this is the main module
if (require.main === module) {
  run();
}

export { run };