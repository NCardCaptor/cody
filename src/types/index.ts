export interface CodeReviewComment {
  path: string;
  line: number;
  body: string;
  severity: 'error' | 'warning' | 'info';
  rule: string;
}

export interface FileChange {
  filename: string;
  status: 'added' | 'removed' | 'modified' | 'renamed' | 'copied' | 'changed' | 'unchanged';
  additions: number;
  deletions: number;
  changes: number;
  patch?: string;
  contents_url: string;
  sha: string;
  blob_url: string;
  raw_url: string;
  previous_filename?: string;
}

export interface PullRequestContext {
  owner: string;
  repo: string;
  pull_number: number;
  head_sha: string;
  base_sha: string;
}

export interface RuleViolation {
  rule: string;
  message: string;
  line: number;
  column?: number;
  severity: 'error' | 'warning' | 'info';
  suggestion?: string;
}

export interface RuleResult {
  violations: RuleViolation[];
  summary: string;
  ruleResults?: { [ruleName: string]: RuleResult };
}
