import { CodeReviewService } from './code-review-service';
import { PullRequestContext } from '../types';
import type { PullRequestOpenedEvent, PullRequestSynchronizeEvent } from '@octokit/webhooks-types';

export class WebhookHandler {
  private codeReviewService: CodeReviewService;

  constructor(codeReviewService: CodeReviewService) {
    this.codeReviewService = codeReviewService;
  }

  public async handlePullRequestOpened(event: PullRequestOpenedEvent): Promise<void> {
    console.log('📥 Pull request opened:', event.payload.pull_request.html_url);

    const context = this.extractPullRequestContext(event);
    await this.codeReviewService.reviewPullRequest(context);
  }

  public async handlePullRequestSynchronized(event: PullRequestSynchronizeEvent): Promise<void> {
    console.log('🔄 Pull request synchronized:', event.payload.pull_request.html_url);

    const context = this.extractPullRequestContext(event);
    await this.codeReviewService.reviewPullRequest(context);
  }

  private extractPullRequestContext(
    event: PullRequestOpenedEvent | PullRequestSynchronizeEvent
  ): PullRequestContext {
    const payload = event.payload;

    return {
      owner: payload.repository.owner.login,
      repo: payload.repository.name,
      pull_number: payload.pull_request.number,
      head_sha: payload.pull_request.head.sha,
      base_sha: payload.pull_request.base.sha,
    };
  }
}
