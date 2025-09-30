# CODY - Code Oversight and Developer Yapper

🤖 **Intelligent code review automation for your pull requests**

CODY is a GitHub Action that provides automated code review using custom rules and AI integration. Perfect for teams who want consistent code quality without complex setup.

## ✨ Features

- 🎯 **Zero Configuration** - Works out of the box with sensible defaults
- 🧠 **AI-Powered Reviews** - Uses OpenAI or compatible models for contextual feedback
- 📋 **Custom Rules** - Extensible rule system (starting with prefer-object-literals)
- ⚡ **Fast Setup** - Just add to your workflow, no servers or webhooks needed
- 🔧 **TypeScript/JavaScript Focus** - Optimized for modern web development
- 🏢 **Enterprise Friendly** - No webhook secrets or complex configurations

## 🚀 Quick Start

### 1. Add to Your Workflow

Create `.github/workflows/code-review.yml` in your repository:

```yaml
name: AI Code Review

on:
  pull_request:
    types: [opened, synchronize]

jobs:
  ai-code-review:
    runs-on: ubuntu-latest
    name: CODY AI Code Review

    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Run CODY Code Review
        uses: your-username/cody@v1 # Replace with actual marketplace path
        with:
          github-token: ${{ secrets.GITHUB_TOKEN }}
          llm-api-key: ${{ secrets.LLM_API_KEY }}
```

### 2. Set Up Your LLM API Key

1. Go to your repository **Settings** → **Secrets and variables** → **Actions**
2. Click **New repository secret**
3. Name: `LLM_API_KEY`
4. Value: Your OpenAI API key (or compatible service)
5. Click **Add secret**

### 3. Open a Pull Request

That's it! CODY will automatically review your pull requests and provide feedback.

## ⚙️ Configuration Options

| Input              | Description                        | Required | Default                                   |
| ------------------ | ---------------------------------- | -------- | ----------------------------------------- |
| `github-token`     | GitHub token for API access        | Yes      | `${{ github.token }}`                     |
| `llm-api-key`      | API key for LLM service            | Yes      | -                                         |
| `llm-base-url`     | Base URL for LLM API               | No       | `https://api.openai.com/v1`               |
| `llm-model`        | LLM model to use                   | No       | `gpt-3.5-turbo`                           |
| `file-patterns`    | Files to review (comma-separated)  | No       | `**/*.ts,**/*.tsx,**/*.js,**/*.jsx`       |
| `exclude-patterns` | Files to exclude (comma-separated) | No       | `node_modules/**,**/*.test.*,**/*.spec.*` |
| `rules-config`     | JSON configuration for rules       | No       | `{}`                                      |

## 🎛️ Advanced Configuration

### Custom File Patterns

```yaml
- name: Run CODY Code Review
  uses: your-username/cody@v1
  with:
    github-token: ${{ secrets.GITHUB_TOKEN }}
    llm-api-key: ${{ secrets.LLM_API_KEY }}
    file-patterns: 'src/**/*.ts,lib/**/*.js'
    exclude-patterns: '**/*.test.ts,**/*.spec.js,dist/**'
```

### Rules Configuration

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

### Custom LLM Service

Works with OpenAI-compatible APIs:

```yaml
- name: Run CODY Code Review
  uses: your-username/cody@v1
  with:
    github-token: ${{ secrets.GITHUB_TOKEN }}
    llm-api-key: ${{ secrets.ANTHROPIC_API_KEY }}
    llm-base-url: 'https://api.anthropic.com/v1'
    llm-model: 'claude-3-sonnet-20240229'
```

## 🔍 Code Review Rules

CODY includes intelligent rules to catch common issues and suggest improvements:

- **Performance optimizations** - Replace inefficient patterns with faster alternatives
- **Readability improvements** - Make code more maintainable and easier to understand
- **Best practices** - Enforce modern JavaScript/TypeScript patterns

**📚 [View Complete Rules Documentation](docs/rules/index.md)**

### Example: Prefer Object Literals

CODY will suggest replacing switch statements with object literals:

```typescript
// ❌ CODY will flag this
switch (status) {
  case 'active':
    return 'green';
  case 'pending':
    return 'yellow';
}

// ✅ CODY suggests this
const COLORS = { active: 'green', pending: 'yellow' };
```

## Evaluation Driven Development (EDD)

This project uses EDD methodology to systematically improve code review accuracy:

```bash
# Run evaluations against production rules
npm run eval

# Run with benchmarking
npm run eval:benchmark

# Test rules in isolation
npm run test:rules
```

See [`docs/evals/README.md`](docs/evals/README.md) for detailed EDD framework documentation.

## Adding New Rules

1. **Create rule implementation**: `src/rules/your-rule-name.ts`
2. **Register in rule registry**: Add to `src/rules/registry/rule-registry.ts`
3. **Create unit tests**: `tests/rules/your-rule-name.test.ts`
4. **Create evaluation dataset**: `evals/datasets/your-rule-name.json`
5. **Test the complete pipeline**:
   ```bash
   npm run test:rules        # Unit tests
   npm run eval              # EDD evaluation
   ```

See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) for detailed development guidance.

## Architecture

```
src/
├── index.ts                     # Main entry point
├── types/                       # TypeScript type definitions
├── rules/                       # Production rules system
│   ├── registry/
│   │   └── rule-registry.ts     # Central rule registry
│   └── prefer-object-literals.ts
├── services/
│   ├── code-review-service.ts   # PR review orchestration
│   ├── llm-service.ts           # LLM integration
│   └── webhook-handler.ts       # GitHub webhook handling

evals/                           # EDD evaluation framework
├── runner.ts                    # Evaluation execution
├── graders.ts                   # Business metrics & scoring
├── datasets/                    # Test cases for rules
└── results/                     # Evaluation outputs

tests/
├── rules/                       # Unit tests for rules
└── [integration-tests]/
```

## 📚 Documentation

- **[Architecture Guide](docs/ARCHITECTURE.md)** - System design and development guidance
- **[Rules Documentation](docs/rules/index.md)** - Complete rules reference and examples
- **[Evaluation Framework](docs/evals/README.md)** - EDD methodology and testing
- **[LLM Context Guide](docs/LLM-CONTEXT-FE.md)** - AI integration and prompting
- **[Rule Examples](docs/evals/prefer-object-literals.md)** - Detailed rule behavior examples
- **[ACTION-README.md](ACTION-README.md)** - GitHub Actions marketplace version (streamlined for end users)

## Development

```bash
# Type checking
npm run type-check

# Run tests
npm test

# Development with hot reload
npm run dev
```

## License

MIT
