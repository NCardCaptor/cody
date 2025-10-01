# Contributing to CODY

Thank you for your interest in contributing to CODY! 🤖

## 🚀 Getting Started

1. **Fork the repository**
2. **Clone your fork**: `git clone https://github.com/YOUR-USERNAME/cody.git`
3. **Install dependencies**: `npm install`
4. **Run tests**: `npm test`

## 🔧 Development

```bash
# Install dependencies
npm install

# Run tests
npm test
npm run test:rules

# Type checking
npm run type-check

# Lint code
npm run lint

# Build the action
npm run build:action

# Run evaluations
npm run eval
```

## 📋 Adding New Rules

1. **Create rule**: `src/rules/your-rule-name.ts`
2. **Register rule**: Add to `src/rules/registry/rule-registry.ts`
3. **Write tests**: `tests/rules/your-rule-name.test.ts`
4. **Create evaluation dataset**: `evals/datasets/your-rule-name.json`
5. **Test**: Run `npm run test:rules` and `npm run eval`

## 🏗️ Architecture

- `src/rules/` - Code review rules
- `src/services/` - Core services (LLM, GitHub API)
- `tests/` - Unit tests
- `evals/` - Evaluation framework

## 📝 Pull Request Guidelines

- Write clear commit messages
- Include tests for new features
- Update documentation as needed
- Ensure all tests pass
- Follow existing code style

## 🤝 Code of Conduct

Be respectful, inclusive, and constructive in all interactions.

## 📄 License

By contributing, you agree that your contributions will be licensed under the MIT License.