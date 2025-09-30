import { Octokit } from '@octokit/rest';
import { RuleRegistry, RuleConfig } from '../rules/registry/rule-registry';
import { LLMService, LLMReviewRequest, LLMReviewResponse } from './llm-service';
import { CodeReviewComment, FileChange, PullRequestContext, RuleResult } from '../types';

export class CodeReviewService {
  private octokit: Octokit;
  private llmService: LLMService;
  private ruleRegistry: RuleRegistry;
  private ruleConfig?: RuleConfig;
  private filePatterns: string[] = ['**/*.ts', '**/*.tsx', '**/*.js', '**/*.jsx'];
  private excludePatterns: string[] = ['node_modules/**', '**/*.test.*', '**/*.spec.*'];

  constructor(githubToken: string, llmService: LLMService, ruleConfig?: RuleConfig) {
    this.octokit = new Octokit({ auth: githubToken });
    this.llmService = llmService;
    this.ruleRegistry = RuleRegistry.getInstance();
    this.ruleConfig = ruleConfig;
  }

  public setFilePatterns(includePatterns: string[], excludePatterns: string[]): void {
    this.filePatterns = includePatterns.filter((p) => p.trim().length > 0);
    this.excludePatterns = excludePatterns.filter((p) => p.trim().length > 0);
  }

  public async reviewPullRequest(context: PullRequestContext): Promise<void> {
    console.log(`🔍 Reviewing PR #${context.pull_number} in ${context.owner}/${context.repo}`);

    try {
      // Get the files changed in this PR
      const { data: files } = await this.octokit.rest.pulls.listFiles({
        owner: context.owner,
        repo: context.repo,
        pull_number: context.pull_number,
      });

      const comments: CodeReviewComment[] = [];

      // Review each changed file
      for (const file of files) {
        if (this.shouldReviewFile(file)) {
          const fileComments = await this.reviewFile(file, context);
          comments.push(...fileComments);
        }
      }

      // Post review comments
      if (comments.length > 0) {
        await this.postReviewComments(comments, context);
        console.log(`✅ Posted ${comments.length} review comments`);
      } else {
        console.log('✅ No issues found in this PR');
      }
    } catch (error) {
      console.error('Error reviewing pull request:', error);
      throw error;
    }
  }

  public async reviewFile(
    file: FileChange,
    context?: PullRequestContext,
    fileContent?: string
  ): Promise<CodeReviewComment[]> {
    console.log(`📁 Reviewing file: ${file.filename}`);

    const comments: CodeReviewComment[] = [];

    try {
      let content: string;

      if (fileContent) {
        // Use provided content (for testing/evals)
        content = fileContent;
      } else if (context) {
        // Get file content from GitHub (for production PR reviews)
        const { data: fileData } = await this.octokit.rest.repos.getContent({
          owner: context.owner,
          repo: context.repo,
          path: file.filename,
          ref: context.head_sha,
        });

        if ('content' in fileData) {
          content = Buffer.from(fileData.content, 'base64').toString('utf8');
        } else {
          return comments;
        }
      } else {
        console.warn(`Cannot get content for ${file.filename}: no context or fileContent provided`);
        return comments;
      }

      // Run all enabled rules through the registry
      const ruleResult = this.ruleRegistry.runRules(content, file.filename, this.ruleConfig);

      // Convert rule violations to comments
      for (const violation of ruleResult.violations) {
        comments.push({
          path: file.filename,
          line: violation.line,
          body: this.formatRuleComment(violation.message, violation.rule, violation.suggestion),
          severity: violation.severity,
          rule: violation.rule,
        });
      }

      // If there are violations, get LLM review
      if (ruleResult.violations.length > 0) {
        const llmComments = await this.getLLMReview(content, file.filename, [ruleResult]);
        comments.push(...llmComments);
      }
    } catch (error) {
      console.error(`Error reviewing file ${file.filename}:`, error);
    }

    return comments;
  }

  private async getLLMReview(
    content: string,
    filename: string,
    ruleResults: RuleResult[]
  ): Promise<CodeReviewComment[]> {
    const comments: CodeReviewComment[] = [];

    try {
      const violations = ruleResults.flatMap((result) =>
        result.violations.map((v) => `${v.rule}: ${v.message}`)
      );

      const llmRequest: LLMReviewRequest = {
        code: content,
        filename,
        ruleViolations: violations,
        context:
          'This is a code review for a GitHub pull request. Focus on the detected rule violations and provide constructive feedback.',
      };

      const llmResponse = await this.llmService.reviewCode(llmRequest);

      // Create a summary comment with LLM feedback
      if (llmResponse.suggestions.length > 0) {
        comments.push({
          path: filename,
          line: 1, // Summary comment at top of file
          body: this.formatLLMComment(llmResponse),
          severity: llmResponse.priority === 'high' ? 'error' : 'info',
          rule: 'llm-review',
        });
      }
    } catch (error) {
      console.error('Error getting LLM review:', error);
    }

    return comments;
  }

  private formatRuleComment(message: string, rule: string, suggestion?: string): string {
    let comment = `**${rule}**: ${message}`;

    if (suggestion) {
      comment += `\n\n💡 **Suggestion**: ${suggestion}`;
    }

    return comment;
  }

  private formatLLMComment(response: LLMReviewResponse): string {
    let comment = '🤖 **AI Code Review**\n\n';

    if (response.suggestions && response.suggestions.length > 0) {
      comment += '**Suggestions:**\n';
      response.suggestions.forEach((suggestion: string, index: number) => {
        comment += `${index + 1}. ${suggestion}\n`;
      });
    }

    if (response.overall_assessment) {
      comment += `\n**Overall Assessment:** ${response.overall_assessment}`;
    }

    comment += `\n\n*Priority: ${response.priority}*`;

    return comment;
  }

  private async postReviewComments(
    comments: CodeReviewComment[],
    context: PullRequestContext
  ): Promise<void> {
    const review = {
      owner: context.owner,
      repo: context.repo,
      pull_number: context.pull_number,
      event: 'COMMENT' as const,
      comments: comments.map((comment) => ({
        path: comment.path,
        line: comment.line,
        body: comment.body,
      })),
    };

    await this.octokit.rest.pulls.createReview(review);
  }

  private shouldReviewFile(file: FileChange): boolean {
    // Skip removed files
    if (file.status === 'removed') {
      return false;
    }

    // Check exclude patterns first
    for (const excludePattern of this.excludePatterns) {
      if (this.matchesPattern(file.filename, excludePattern)) {
        return false;
      }
    }

    // Check include patterns
    for (const includePattern of this.filePatterns) {
      if (this.matchesPattern(file.filename, includePattern)) {
        return true;
      }
    }

    return false;
  }

  private matchesPattern(filename: string, pattern: string): boolean {
    // Convert glob pattern to regex for simple matching
    const regexPattern = pattern
      .replace(/\*\*/g, '.*') // ** matches any directory
      .replace(/\*/g, '[^/]*') // * matches any file/dir name
      .replace(/\./g, '\\.'); // Escape dots

    const regex = new RegExp(`^${regexPattern}$`);
    return regex.test(filename);
  }
}
