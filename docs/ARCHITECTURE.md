# Architecture: Rules vs Evaluations

This document explains the clear separation between **production rules** (what reviews PRs) and **evaluation datasets** (what tests the rules).

## 🏗️ Architecture Overview

```
src/
├── rules/                          # PRODUCTION RULES
│   ├── registry/
│   │   └── rule-registry.ts        # Central registry for all rules
│   ├── prefer-object-literals.ts   # Individual rule implementations
│   └── [future-rules].ts
│
└── services/
    └── code-review-service.ts      # Uses RuleRegistry for PR reviews

evals/                              # EVALUATION FRAMEWORK
├── runner.ts                       # EDD evaluation runner
├── graders.ts                      # Business metrics & grading
├── datasets/                       # Test cases for rules
│   └── prefer-object-literals.json
└── results/                        # Evaluation outputs

tests/
├── rules/                          # UNIT TESTS for rules
│   ├── prefer-object-literals.test.ts
│   └── rule-registry.test.ts
└── [integration-tests]/
```

## 📋 Production Rules System

### RuleRegistry (`src/rules/registry/rule-registry.ts`)

- **Purpose**: Central registry for all production rules used in PR reviews
- **Responsibilities**:
  - Manage rule registration and configuration
  - Execute enabled rules against code
  - Handle rule failures gracefully
  - Support rule configuration overrides

### Individual Rules (`src/rules/*.ts`)

- **Purpose**: Implement specific code analysis rules
- **Pattern**: Each rule is a class with a static `check()` method
- **Example**: `PreferObjectLiteralsRule.check(content, filename)`

### CodeReviewService (`src/services/code-review-service.ts`)

- **Purpose**: Orchestrate PR reviews using the rule registry
- **Flow**: GitHub PR → Get files → Run rules → Post comments

## 🧪 Evaluation Framework

### Purpose: Test and improve rule accuracy using EDD methodology

### EvalRunner (`evals/runner.ts`)

- **Purpose**: Execute evaluation datasets against production rules
- **Key Point**: Tests the SAME rules used in production PR reviews
- **Output**: Accuracy metrics, business impact analysis

### Grading System (`evals/graders.ts`)

- **Purpose**: Comprehensive scoring with business impact focus
- **Metrics**: Precision, recall, F1 score, false positive rates
- **Business Impact**: Development velocity, code quality estimates

### Eval Datasets (`evals/datasets/*.json`)

- **Purpose**: Test cases with expected outcomes
- **Structure**: Input code + expected violations/suggestions
- **Source**: Real-world examples from LLM-CONTEXT-FE.md

## 🔄 Development Workflow

### 1. Rule Development

```bash
# 1. Create new rule
touch src/rules/new-rule.ts

# 2. Add to registry
# Edit src/rules/registry/rule-registry.ts

# 3. Test rule logic
npm run test:rules

# 4. Create evaluation dataset
touch evals/datasets/new-rule.json

# 5. Test with evaluations
npm run eval
```

### 2. Testing Layers

1. **Unit Tests** (`tests/rules/`): Test rule logic in isolation
2. **Integration Tests**: Test rule registry and service integration
3. **Evaluation Tests** (`evals/`): Test rule performance with business metrics

### 3. CI Pipeline

```yaml
# .github/workflows/rules-test.yml
- Rule unit tests
- Rule registry integration
- Rule configuration validation

# .github/workflows/eval.yml
- EDD evaluation runs
- Performance regression checks
- Business metrics tracking
```

## 🎯 Key Separation Benefits

### Production Reliability

- **Rules are battle-tested** through comprehensive unit tests
- **Registry handles failures gracefully** without breaking PR reviews
- **Configuration allows quick rule disabling** if issues arise

### EDD-Driven Improvement

- **Quantified rule performance** with business impact metrics
- **Data-driven iteration** based on accuracy and false positive rates
- **Regression prevention** through automated evaluation runs

### Scalable Architecture

- **Easy rule addition** through registry pattern
- **Consistent rule interface** for maintainability
- **Independent testing** of rules vs evaluation framework

## 📊 Example: Adding a New Rule

### 1. Implement Rule (`src/rules/no-console-log.ts`)

```typescript
export class NoConsoleLogRule {
  static check(content: string, filename: string): RuleResult {
    // Rule implementation
  }
}
```

### 2. Register Rule (`src/rules/registry/rule-registry.ts`)

```typescript
this.registerRule({
  name: 'no-console-log',
  description: 'Disallows console.log statements',
  category: 'best-practices',
  severity: 'warning',
  enabled: true,
  check: NoConsoleLogRule.check,
});
```

### 3. Create Tests (`tests/rules/no-console-log.test.ts`)

```typescript
describe('NoConsoleLogRule', () => {
  it('should detect console.log statements', () => {
    const result = NoConsoleLogRule.check('console.log("test")', 'test.js');
    expect(result.violations).toHaveLength(1);
  });
});
```

### 4. Create Eval Dataset (`evals/datasets/no-console-log.json`)

```json
[
  {
    "id": "console-1",
    "name": "Basic console.log detection",
    "input": { "code": "console.log('debug')", "filename": "test.js" },
    "expected": { "hasViolations": true, "violationType": "no-console-log" }
  }
]
```

### 5. Rule is Now Available

- ✅ **Production**: Used in all PR reviews automatically
- ✅ **Testing**: Unit tests validate rule logic
- ✅ **Evaluation**: EDD framework tracks performance
- ✅ **CI**: Automated testing and evaluation runs

## 🚀 Benefits of This Architecture

### For Rule Authors

- **Clear development path**: Implement → Test → Evaluate → Deploy
- **Immediate feedback**: Unit tests catch logic errors early
- **Performance visibility**: EDD shows real-world rule effectiveness

### For System Reliability

- **Fault isolation**: Rule failures don't break entire system
- **Quick recovery**: Rules can be disabled via configuration
- **Gradual rollout**: New rules can be tested before full deployment

### for Continuous Improvement

- **Data-driven decisions**: Metrics guide rule improvements
- **Business impact tracking**: Connect code quality to development velocity
- **Regression prevention**: Automated checks prevent performance degradation

This architecture ensures that production PR reviews use robust, well-tested rules while providing the framework for continuous, data-driven improvement through EDD methodology.
