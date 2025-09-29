import { EvalCase, EvalResult } from './runner';

export interface GraderConfig {
  name: string;
  weight: number;
  threshold?: number;
}

export interface BusinessMetrics {
  falsePositiveRate: number;
  falseNegativeRate: number;
  precision: number;
  recall: number;
  f1Score: number;
  developmentVelocityImpact: number; // % change in development speed
  codeQualityImprovement: number; // % improvement in code quality metrics
}

export class CodeReviewGrader {
  private graderConfigs: GraderConfig[] = [
    { name: 'violation_detection', weight: 0.4, threshold: 0.8 },
    { name: 'rule_classification', weight: 0.3, threshold: 0.7 },
    { name: 'suggestion_relevance', weight: 0.2, threshold: 0.6 },
    { name: 'false_positive_penalty', weight: -0.1, threshold: 0.1 }
  ];

  /**
   * Comprehensive grading that considers both accuracy and business impact
   */
  gradeEvaluation(results: EvalResult[]): {
    overallScore: number;
    graderScores: Record<string, number>;
    businessMetrics: BusinessMetrics;
    recommendations: string[];
  } {
    const graderScores = this.calculateGraderScores(results);
    const businessMetrics = this.calculateBusinessMetrics(results);
    const overallScore = this.calculateWeightedScore(graderScores);
    const recommendations = this.generateRecommendations(graderScores, businessMetrics);

    return {
      overallScore,
      graderScores,
      businessMetrics,
      recommendations
    };
  }

  private calculateGraderScores(results: EvalResult[]): Record<string, number> {
    const scores: Record<string, number> = {};

    // Violation Detection Accuracy
    const violationAccuracy = this.calculateViolationDetectionScore(results);
    scores.violation_detection = violationAccuracy;

    // Rule Classification Accuracy
    const ruleAccuracy = this.calculateRuleClassificationScore(results);
    scores.rule_classification = ruleAccuracy;

    // Suggestion Relevance Score
    const suggestionScore = this.calculateSuggestionRelevanceScore(results);
    scores.suggestion_relevance = suggestionScore;

    // False Positive Penalty
    const falsePositivePenalty = this.calculateFalsePositivePenalty(results);
    scores.false_positive_penalty = falsePositivePenalty;

    return scores;
  }

  private calculateViolationDetectionScore(results: EvalResult[]): number {
    let correct = 0;
    for (const result of results) {
      if (result.actual.hasViolations === result.case.expected.hasViolations) {
        correct++;
      }
    }
    return correct / results.length;
  }

  private calculateRuleClassificationScore(results: EvalResult[]): number {
    let correct = 0;
    let applicable = 0;

    for (const result of results) {
      if (result.case.expected.violationType && result.actual.violationType) {
        applicable++;
        if (result.actual.violationType === result.case.expected.violationType) {
          correct++;
        }
      }
    }

    return applicable > 0 ? correct / applicable : 1.0;
  }

  private calculateSuggestionRelevanceScore(results: EvalResult[]): number {
    let totalRelevance = 0;
    let applicableCases = 0;

    for (const result of results) {
      if (result.case.expected.suggestions && result.actual.suggestions.length > 0) {
        applicableCases++;
        const relevance = this.calculateRelevanceScore(
          result.case.expected.suggestions,
          result.actual.suggestions
        );
        totalRelevance += relevance;
      }
    }

    return applicableCases > 0 ? totalRelevance / applicableCases : 1.0;
  }

  private calculateRelevanceScore(expectedSuggestions: string[], actualSuggestions: string[]): number {
    if (expectedSuggestions.length === 0 || actualSuggestions.length === 0) return 0;

    let bestScore = 0;
    for (const expected of expectedSuggestions) {
      for (const actual of actualSuggestions) {
        const similarity = this.calculateStringSimilarity(expected.toLowerCase(), actual.toLowerCase());
        bestScore = Math.max(bestScore, similarity);
      }
    }

    return bestScore;
  }

  private calculateStringSimilarity(str1: string, str2: string): number {
    // Simple keyword-based similarity
    const words1 = str1.split(/\s+/);
    const words2 = str2.split(/\s+/);

    let matches = 0;
    for (const word1 of words1) {
      if (word1.length > 2 && words2.some(word2 =>
        word2.includes(word1) || word1.includes(word2)
      )) {
        matches++;
      }
    }

    return words1.length > 0 ? matches / words1.length : 0;
  }

  private calculateFalsePositivePenalty(results: EvalResult[]): number {
    let falsePositives = 0;
    for (const result of results) {
      if (result.actual.hasViolations && !result.case.expected.hasViolations) {
        falsePositives++;
      }
    }
    return falsePositives / results.length;
  }

  private calculateWeightedScore(graderScores: Record<string, number>): number {
    let weightedSum = 0;
    let totalWeight = 0;

    for (const config of this.graderConfigs) {
      const score = graderScores[config.name] || 0;
      weightedSum += score * config.weight;
      totalWeight += Math.abs(config.weight);
    }

    return Math.max(0, Math.min(1, weightedSum / totalWeight));
  }

  private calculateBusinessMetrics(results: EvalResult[]): BusinessMetrics {
    let truePositives = 0;
    let falsePositives = 0;
    let trueNegatives = 0;
    let falseNegatives = 0;

    for (const result of results) {
      const actualHasViolation = result.actual.hasViolations;
      const expectedHasViolation = result.case.expected.hasViolations;

      if (actualHasViolation && expectedHasViolation) {
        truePositives++;
      } else if (actualHasViolation && !expectedHasViolation) {
        falsePositives++;
      } else if (!actualHasViolation && !expectedHasViolation) {
        trueNegatives++;
      } else {
        falseNegatives++;
      }
    }

    const total = results.length;
    const precision = truePositives + falsePositives > 0 ?
      truePositives / (truePositives + falsePositives) : 0;
    const recall = truePositives + falseNegatives > 0 ?
      truePositives / (truePositives + falseNegatives) : 0;

    return {
      falsePositiveRate: falsePositives / total,
      falseNegativeRate: falseNegatives / total,
      precision,
      recall,
      f1Score: precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0,
      developmentVelocityImpact: this.estimateVelocityImpact(falsePositives, truePositives),
      codeQualityImprovement: this.estimateQualityImprovement(truePositives, results.length)
    };
  }

  private estimateVelocityImpact(falsePositives: number, truePositives: number): number {
    // Estimate impact on development velocity
    // False positives slow down development, true positives improve long-term velocity
    const falsePositiveImpact = falsePositives * -0.1; // Each FP reduces velocity by 10%
    const truePositiveImpact = truePositives * 0.05; // Each TP improves velocity by 5%
    return falsePositiveImpact + truePositiveImpact;
  }

  private estimateQualityImprovement(truePositives: number, totalCases: number): number {
    // Estimate code quality improvement as percentage
    return (truePositives / totalCases) * 100;
  }

  private generateRecommendations(
    graderScores: Record<string, number>,
    businessMetrics: BusinessMetrics
  ): string[] {
    const recommendations: string[] = [];

    // Violation Detection Recommendations
    if (graderScores.violation_detection < 0.8) {
      recommendations.push(
        "🔍 Improve violation detection accuracy by refining rule patterns and adding more training examples"
      );
    }

    // Rule Classification Recommendations
    if (graderScores.rule_classification < 0.7) {
      recommendations.push(
        "🏷️ Enhance rule classification by improving LLM prompts and adding rule-specific context"
      );
    }

    // Suggestion Quality Recommendations
    if (graderScores.suggestion_relevance < 0.6) {
      recommendations.push(
        "💡 Improve suggestion quality by providing better examples and context in prompts"
      );
    }

    // False Positive Recommendations
    if (businessMetrics.falsePositiveRate > 0.2) {
      recommendations.push(
        "⚠️ Reduce false positives to improve developer experience - consider stricter rule conditions"
      );
    }

    // Business Impact Recommendations
    if (businessMetrics.developmentVelocityImpact < 0) {
      recommendations.push(
        "🚀 Current implementation may slow development - focus on reducing false positives"
      );
    }

    // Overall Performance Recommendations
    if (businessMetrics.f1Score < 0.7) {
      recommendations.push(
        "📊 Overall performance needs improvement - consider model fine-tuning or prompt engineering"
      );
    }

    return recommendations;
  }

  /**
   * Generate a detailed performance report
   */
  generateReport(results: EvalResult[]): string {
    const evaluation = this.gradeEvaluation(results);
    const { overallScore, graderScores, businessMetrics, recommendations } = evaluation;

    let report = `
# Code Review Evaluation Report
Generated: ${new Date().toISOString()}

## Overall Performance
- **Overall Score**: ${(overallScore * 100).toFixed(1)}%
- **Evaluation Status**: ${overallScore >= 0.7 ? '✅ PASSING' : '❌ NEEDS IMPROVEMENT'}

## Detailed Scores
`;

    for (const [grader, score] of Object.entries(graderScores)) {
      const percentage = (score * 100).toFixed(1);
      const status = score >= 0.7 ? '✅' : score >= 0.5 ? '⚠️' : '❌';
      report += `- **${grader.replace('_', ' ').toUpperCase()}**: ${percentage}% ${status}\n`;
    }

    report += `
## Business Metrics
- **Precision**: ${(businessMetrics.precision * 100).toFixed(1)}%
- **Recall**: ${(businessMetrics.recall * 100).toFixed(1)}%
- **F1 Score**: ${(businessMetrics.f1Score * 100).toFixed(1)}%
- **False Positive Rate**: ${(businessMetrics.falsePositiveRate * 100).toFixed(1)}%
- **False Negative Rate**: ${(businessMetrics.falseNegativeRate * 100).toFixed(1)}%
- **Est. Development Velocity Impact**: ${businessMetrics.developmentVelocityImpact.toFixed(1)}%
- **Est. Code Quality Improvement**: ${businessMetrics.codeQualityImprovement.toFixed(1)}%

## Recommendations
`;

    recommendations.forEach(rec => {
      report += `${rec}\n`;
    });

    report += `
## Test Cases Summary
- **Total Cases**: ${results.length}
- **Passed**: ${results.filter(r => r.passed).length}
- **Failed**: ${results.filter(r => !r.passed).length}
- **Average Score**: ${(results.reduce((sum, r) => sum + r.score, 0) / results.length * 100).toFixed(1)}%
`;

    return report;
  }
}