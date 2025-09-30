# CODY - AI Code Review Action

🤖 **Intelligent code review automation for your pull requests**

CODY is a GitHub Action that provides automated code review using custom rules and AI integration. Perfect for teams who want consistent code quality without the complexity of webhook setup.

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
        uses: your-username/cody@v1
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

## 🔍 What CODY Reviews

### Current Rules

- **prefer-object-literals**: Suggests replacing switch statements and functions with object literals for better performance

### AI Review Features

- Code quality analysis
- Best practices suggestions
- Performance improvements
- Maintainability recommendations
- Security considerations

## 🏢 Why Choose CODY Over Webhooks?

| Feature                   | CODY Action                | Webhook Bots                         |
| ------------------------- | -------------------------- | ------------------------------------ |
| **Setup Complexity**      | ✅ Add to workflow         | ❌ Server + webhooks + secrets       |
| **Enterprise Compatible** | ✅ No webhook restrictions | ❌ May be blocked by firewalls       |
| **Maintenance**           | ✅ Zero maintenance        | ❌ Server management required        |
| **Scaling**               | ✅ GitHub handles it       | ❌ Scale your own infrastructure     |
| **Security**              | ✅ Repository secrets only | ❌ Webhook secrets + server security |

## 🔒 Security

- Uses GitHub's built-in token authentication
- API keys stored securely in GitHub Secrets
- No external servers or webhook endpoints
- Runs in GitHub's secure action environment

## 📈 Example Output

CODY will comment on your pull requests with:

```markdown
**prefer-object-literals**: Consider replacing this switch statement with an object literal

💡 **Suggestion**:
const COLOR_BY_STATUS = {
active: 'bg-green-100 text-green-800',
completed: 'bg-gray-100 text-gray-800',
default: 'bg-gray-100 text-gray-800'
} as const;
```

## 🤝 Contributing

Want to add more rules or improve CODY? Check out our [contribution guidelines](CONTRIBUTING.md).

## 📄 License

MIT License - see [LICENSE](LICENSE) for details.

---

**Made with ❤️ for better code quality**
