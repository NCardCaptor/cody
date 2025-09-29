#!/usr/bin/env ts-node

import { CodeReviewService } from '../src/services/code-review-service';
import { LLMService } from '../src/services/llm-service';
import { CodeReviewGrader } from './graders';
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join } from 'path';

export interface EvalCase {
  id: string;
  name: string;
  description: string;
  input: {
    code: string;
    filename: string;
    language: string;
  };
  expected: {
    hasViolations: boolean;
    violationType?: string;
    suggestions?: string[];
  };
}

export interface EvalResult {
  case: EvalCase;
  actual: {
    hasViolations: boolean;
    violationType?: string;
    suggestions: string[];
  };
  score: number;
  passed: boolean;
  details: string;
}

export interface EvalSummary {
  totalCases: number;
  passed: number;
  failed: number;
  accuracy: number;
  averageScore: number;
  timestamp: string;
  results: EvalResult[];
}

export class EvalRunner {
  private codeReviewService: CodeReviewService;
  private grader: CodeReviewGrader;

  constructor() {
    // Initialize with mock GitHub token for eval purposes
    const llmService = new LLMService({
      apiKey: process.env.LLM_API_KEY || 'mock-key',
      baseURL: process.env.LLM_BASE_URL || 'https://api.openai.com/v1',
      model: process.env.LLM_MODEL || 'gpt-3.5-turbo'
    });

    this.codeReviewService = new CodeReviewService('mock-github-token', llmService);
    this.grader = new CodeReviewGrader();
  }

  async runEvaluation(datasetPath: string): Promise<EvalSummary> {
    console.log(`🔍 Loading evaluation dataset from: ${datasetPath}`);

    if (!existsSync(datasetPath)) {
      throw new Error(`Dataset file not found: ${datasetPath}`);
    }

    const dataset: EvalCase[] = JSON.parse(readFileSync(datasetPath, 'utf-8'));
    console.log(`📊 Found ${dataset.length} evaluation cases`);

    const results: EvalResult[] = [];

    for (const evalCase of dataset) {
      console.log(`\n🧪 Running case: ${evalCase.name}`);

      try {
        const result = await this.evaluateCase(evalCase);
        results.push(result);

        const status = result.passed ? '✅' : '❌';
        console.log(`${status} Score: ${result.score.toFixed(2)} - ${result.details}`);
      } catch (error) {
        console.error(`❌ Error evaluating case ${evalCase.name}:`, error);
        results.push({
          case: evalCase,
          actual: { hasViolations: false, suggestions: [] },
          score: 0,
          passed: false,
          details: `Error: ${error instanceof Error ? error.message : 'Unknown error'}`
        });
      }
    }

    const summary = this.calculateSummary(results);

    // Generate comprehensive grading report
    const gradingReport = this.grader.gradeEvaluation(results);
    console.log(`\n📈 Evaluation Complete:`);
    console.log(`   Overall Score: ${(gradingReport.overallScore * 100).toFixed(1)}%`);
    console.log(`   Accuracy: ${summary.accuracy.toFixed(1)}%`);
    console.log(`   Passed: ${summary.passed}/${summary.totalCases}`);
    console.log(`   F1 Score: ${(gradingReport.businessMetrics.f1Score * 100).toFixed(1)}%`);
    console.log(`   False Positive Rate: ${(gradingReport.businessMetrics.falsePositiveRate * 100).toFixed(1)}%`);

    if (gradingReport.recommendations.length > 0) {
      console.log(`\n💡 Recommendations:`);
      gradingReport.recommendations.forEach(rec => console.log(`   ${rec}`));
    }

    return summary;
  }

  private async evaluateCase(evalCase: EvalCase): Promise<EvalResult> {
    // Mock a file object for the code review service
    const mockFile = {
      filename: evalCase.input.filename,
      status: 'modified' as const,
      additions: evalCase.input.code.split('\n').length,
      deletions: 0,
      changes: 1,
      contents_url: 'mock-url',
      patch: evalCase.input.code
    };

    // Run the code review using the production rule registry
    const comments = await this.codeReviewService.reviewFile(mockFile, evalCase.input.code);

    const actual = {
      hasViolations: comments.length > 0,
      violationType: comments[0]?.rule || undefined,
      suggestions: comments.map(c => c.body)
    };

    // Calculate score based on accuracy
    let score = 0;
    let details = '';

    // Check if violation detection matches expectation
    const violationDetectionCorrect = actual.hasViolations === evalCase.expected.hasViolations;
    if (violationDetectionCorrect) {
      score += 0.5; // 50% for correct violation detection
    }

    // Check if violation type matches (if applicable)
    if (evalCase.expected.violationType && actual.violationType) {
      if (actual.violationType === evalCase.expected.violationType) {
        score += 0.3; // 30% for correct violation type
      }
    } else if (!evalCase.expected.violationType && !actual.violationType) {
      score += 0.3; // 30% if both don't expect/detect specific type
    }

    // Check if suggestions are relevant (basic keyword matching)
    if (evalCase.expected.suggestions && actual.suggestions.length > 0) {
      const keywordMatch = this.checkSuggestionRelevance(
        evalCase.expected.suggestions,
        actual.suggestions
      );
      score += keywordMatch * 0.2; // 20% for suggestion relevance
    } else if (!evalCase.expected.suggestions && actual.suggestions.length === 0) {
      score += 0.2; // 20% if no suggestions expected and none provided
    }

    details = `Violation detection: ${violationDetectionCorrect ? 'correct' : 'incorrect'}, ` +
              `Type: ${actual.violationType || 'none'}, ` +
              `Suggestions: ${actual.suggestions.length}`;

    return {
      case: evalCase,
      actual,
      score,
      passed: score >= 0.7, // Pass threshold of 70%
      details
    };
  }

  private checkSuggestionRelevance(expected: string[], actual: string[]): number {
    if (expected.length === 0 || actual.length === 0) return 0;

    let relevantCount = 0;
    for (const expectedSuggestion of expected) {
      const keywords = expectedSuggestion.toLowerCase().split(/\s+/);
      for (const actualSuggestion of actual) {
        const actualLower = actualSuggestion.toLowerCase();
        const matchingKeywords = keywords.filter(keyword =>
          actualLower.includes(keyword)
        );
        if (matchingKeywords.length > keywords.length * 0.3) {
          relevantCount++;
          break;
        }
      }
    }

    return relevantCount / expected.length;
  }

  private calculateSummary(results: EvalResult[]): EvalSummary {
    const passed = results.filter(r => r.passed).length;
    const totalScore = results.reduce((sum, r) => sum + r.score, 0);

    return {
      totalCases: results.length,
      passed,
      failed: results.length - passed,
      accuracy: (passed / results.length) * 100,
      averageScore: totalScore / results.length,
      timestamp: new Date().toISOString(),
      results
    };
  }

  saveResults(summary: EvalSummary, outputPath: string): void {
    // Generate detailed report with business metrics
    const report = this.grader.generateReport(summary.results);
    const reportPath = outputPath.replace('.json', '-report.md');

    writeFileSync(outputPath, JSON.stringify(summary, null, 2));
    writeFileSync(reportPath, report);

    console.log(`💾 Results saved to: ${outputPath}`);
    console.log(`📊 Detailed report saved to: ${reportPath}`);
  }
}

// CLI usage
if (require.main === module) {
  const runner = new EvalRunner();
  const datasetPath = process.argv[2] || join(__dirname, 'datasets', 'prefer-object-literals.json');
  const outputPath = process.argv[3] || join(__dirname, 'results', `eval-${Date.now()}.json`);

  runner.runEvaluation(datasetPath)
    .then(summary => {
      runner.saveResults(summary, outputPath);
      process.exit(summary.accuracy >= 70 ? 0 : 1); // Exit with error if accuracy < 70%
    })
    .catch(error => {
      console.error('❌ Evaluation failed:', error);
      process.exit(1);
    });
}