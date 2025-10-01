import { CodeReviewService } from './code-review-service';
import { PullRequestContext } from '../types';
import type { PullRequestOpenedEvent, PullRequestSynchronizeEvent } from '@octokit/webhooks-types';

export class WebhookHandler {
  private codeReviewService: CodeReviewService;

  constructor(codeReviewService: CodeReviewService) {
    this.codeReviewService = codeReviewService;
  }

  public async handlePullRequestOpened(event: PullRequestOpenedEvent): Promise<void> {
    console.log('📥 Pull request opened:', event.pull_request.html_url);

    const context = this.extractPullRequestContext(event);
    await this.codeReviewService.reviewPullRequest(context);
  }

  public async handlePullRequestSynchronized(event: PullRequestSynchronizeEvent): Promise<void> {
    console.log('🔄 Pull request synchronized:', event.pull_request.html_url);

    const context = this.extractPullRequestContext(event);
    await this.codeReviewService.reviewPullRequest(context);
  }

  private extractPullRequestContext(
    event: PullRequestOpenedEvent | PullRequestSynchronizeEvent
  ): PullRequestContext {

    return {
      owner: event.repository.owner.login,
      repo: event.repository.name,
      pull_number: event.pull_request.number,
      head_sha: event.pull_request.head.sha,
      base_sha: event.pull_request.base.sha,
    };
  }
}
