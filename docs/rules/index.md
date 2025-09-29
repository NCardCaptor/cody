# CODY Rules Reference

This directory contains detailed documentation for all available CODY code review rules. Each rule is designed to improve code quality, performance, and maintainability.

## Available Rules

### Performance & Readability

| Rule | Description | Severity | Status |
|------|-------------|----------|--------|
| [`prefer-object-literals`](./prefer-object-literals.md) | Replace switch statements and functions with object literals | Warning | ✅ Active |

## Rule Categories

### 🚀 Performance & Readability
Rules focused on improving code performance and making it more readable.

- [`prefer-object-literals`](./prefer-object-literals.md) - Convert switch statements to object literals

### 🔧 Maintainability
*Coming soon* - Rules for improving code maintainability and reducing technical debt.

### 🛡️ Security
*Coming soon* - Rules for identifying potential security issues.

### 🎯 Best Practices
*Coming soon* - Rules enforcing JavaScript/TypeScript best practices.

## Rule Severity Levels

- **Error**: Issues that should block PR merging
- **Warning**: Issues that should be reviewed but don't block merging
- **Info**: Suggestions for improvement

## Configuration

Rules can be configured in your workflow:

```yaml
- name: Run CODY Code Review
  uses: your-username/cody@v1
  with:
    github-token: ${{ secrets.GITHUB_TOKEN }}
    llm-api-key: ${{ secrets.LLM_API_KEY }}
    rules-config: |
      {
        "prefer-object-literals": {
          "enabled": true,
          "severity": "warning"
        }
      }
```

## Contributing New Rules

Interested in adding new rules? See our [Contributing Guide](../CONTRIBUTING.md) for:

1. Rule development guidelines
2. Testing requirements
3. Documentation standards
4. Submission process

## Rule Development

Each rule follows the CODY architecture:

1. **Rule Implementation** (`src/rules/`)
2. **Unit Tests** (`tests/rules/`)
3. **Evaluation Dataset** (`evals/datasets/`)
4. **Documentation** (`docs/rules/`)

This ensures comprehensive testing and validation using our Evaluation Driven Development (EDD) methodology.