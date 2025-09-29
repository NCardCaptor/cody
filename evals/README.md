# Evaluation Driven Development (EDD) Framework

This directory implements an Evaluation Driven Development framework for the code review bot, following the methodology described in OpenAI's EDD cookbook.

## Overview

EDD helps us systematically improve the code review bot by:
- **Quantifying performance** with structured evaluations
- **Connecting evals to business metrics** (developer productivity, code quality)
- **Guiding iterative improvements** based on data rather than intuition
- **Preventing regression** through automated testing

## Framework Components

### 1. Evaluation Runner (`runner.ts`)
- Executes evaluation datasets against the code review service
- Provides comprehensive scoring and business metrics
- Generates detailed performance reports

### 2. Grading System (`graders.ts`)
- Multi-dimensional grading with business impact focus
- Tracks precision, recall, F1 score, and false positive rates
- Estimates impact on development velocity and code quality
- Provides actionable improvement recommendations

### 3. Test Datasets (`datasets/`)
- **`prefer-object-literals.json`**: Test cases for the prefer-object-literals rule
- Includes positive and negative examples from real coding patterns
- Covers edge cases and exceptions to the rule

### 4. CI Integration (`.github/workflows/eval.yml`)
- Automated evaluation runs on PRs and daily schedule
- Performance regression detection
- Benchmark tracking over time

## Usage

### Run Local Evaluation
```bash
# Quick evaluation
npm run eval

# Benchmark with timestamped results
npm run eval:benchmark

# Custom dataset and output
npx ts-node evals/runner.ts evals/datasets/prefer-object-literals.json evals/results/my-eval.json
```

### Environment Variables
```env
LLM_API_KEY=your_llm_api_key
LLM_BASE_URL=https://api.openai.com/v1  # optional
LLM_MODEL=gpt-3.5-turbo                 # optional
```

### Understanding Results

#### Overall Performance Metrics
- **Overall Score**: Weighted composite score (target: >70%)
- **Accuracy**: Simple pass/fail rate
- **F1 Score**: Balanced precision and recall measure

#### Business Impact Metrics
- **False Positive Rate**: % of incorrect violations flagged (target: <20%)
- **Precision**: % of flagged violations that are actually violations
- **Recall**: % of actual violations that were caught
- **Development Velocity Impact**: Estimated effect on development speed
- **Code Quality Improvement**: Estimated improvement in code quality

#### Grader Components
1. **Violation Detection** (40%): Can we correctly identify when a rule applies?
2. **Rule Classification** (30%): Do we correctly identify which rule was violated?
3. **Suggestion Relevance** (20%): Are our suggestions helpful and accurate?
4. **False Positive Penalty** (-10%): Penalty for flagging non-violations

## Continuous Improvement Process

### 1. Baseline Measurement
```bash
npm run eval:benchmark
```
Review current performance metrics and identify improvement areas.

### 2. Iterative Enhancement
Based on evaluation results:
- **Low Violation Detection**: Improve rule patterns, add training examples
- **Poor Rule Classification**: Enhance LLM prompts with better context
- **Irrelevant Suggestions**: Provide better examples in prompts
- **High False Positives**: Tighten rule conditions, improve specificity

### 3. Validation
After each improvement:
```bash
npm run eval
```
Ensure changes improve target metrics without regressing others.

### 4. Business Impact Assessment
Track trends in:
- Developer satisfaction with code review quality
- Time spent addressing false positives
- Actual code quality improvements in merged PRs

## Dataset Creation Guidelines

When adding new evaluation cases:

### Good Test Cases Include:
- **Clear positive examples**: Code that should trigger the rule
- **Clear negative examples**: Similar code that should NOT trigger the rule
- **Edge cases**: Boundary conditions and exceptions
- **Real-world patterns**: Actual code patterns developers write

### Test Case Structure:
```json
{
  "id": "unique-identifier",
  "name": "Human-readable test name",
  "description": "What this test validates",
  "input": {
    "code": "// Code to analyze",
    "filename": "example.ts",
    "language": "typescript"
  },
  "expected": {
    "hasViolations": true/false,
    "violationType": "rule-name",
    "suggestions": ["expected suggestion keywords"]
  }
}
```

## Expanding the Framework

### Adding New Rules
1. Create new dataset: `evals/datasets/new-rule-name.json`
2. Add test cases covering positive/negative examples
3. Update CI workflow to include new dataset in benchmark runs
4. Set performance targets based on rule complexity

### Advanced Grading
The grading system can be extended with:
- **Custom graders** for specific rule types
- **Weighted importance** based on business impact
- **Historical trend analysis** to track improvements
- **A/B testing framework** for comparing approaches

### Business Metrics Integration
Connect evaluations to real business outcomes:
- Survey developers on review quality
- Measure time spent on code review activities
- Track code quality metrics in production
- Monitor false positive complaint rates

## Best Practices

### Evaluation-First Development
1. **Start with evals** when adding new rules
2. **Set performance targets** before implementation
3. **Use data to guide decisions** rather than intuition
4. **Iterate based on metrics** not subjective feedback

### Maintaining Quality
- **Run evaluations on every PR** to prevent regression
- **Set CI failure thresholds** to maintain standards
- **Review failed cases** to understand model limitations
- **Update datasets** as new code patterns emerge

### Scaling Considerations
- **Parallel evaluation** for faster CI runs
- **Dataset versioning** for reproducible results
- **Result caching** to avoid redundant API calls
- **Cost monitoring** for LLM API usage

## Troubleshooting

### Common Issues

**Low Accuracy Scores**
- Review false positive cases in detailed results
- Check if rule patterns are too broad/narrow
- Validate dataset quality and label accuracy

**High API Costs**
- Implement result caching for identical inputs
- Use smaller/cheaper models for initial iterations
- Batch API requests where possible

**Slow Evaluation Runs**
- Parallelize evaluation cases
- Cache LLM responses for repeated patterns
- Use faster models for development iterations

**Inconsistent Results**
- Set temperature=0 for deterministic outputs
- Use multiple runs and average results
- Check for prompt injection or adversarial inputs

---

This EDD framework provides the foundation for systematic, data-driven improvement of the code review bot. By focusing on measurable outcomes and business impact, we can ensure the bot becomes increasingly valuable to developers over time.