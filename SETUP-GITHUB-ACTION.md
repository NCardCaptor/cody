# 🚀 CODY GitHub Action Setup Guide

Your CODY bot is now ready to deploy as a GitHub Action! Follow these steps to get it running.

## ✅ What's Been Built

- ✅ **GitHub Action files** (`action.yml`, `dist/action.js`)
- ✅ **Sample workflow** (`.github/workflows/cody-code-review.yml`)
- ✅ **Example workflow** (`example-workflow.yml`) for external repos
- ✅ **All dependencies** resolved and TypeScript compiled

## 🔧 Quick Setup Options

### Option A: Test in This Repository

1. **Add your LLM API key as a secret:**
   ```bash
   # Go to: Settings → Secrets → Actions → New repository secret
   # Name: LLM_API_KEY
   # Value: your-openai-api-key
   ```

2. **Create a test pull request:**
   - Make any code changes
   - Open a PR
   - CODY will automatically review it! 🤖

### Option B: Use in Another Repository

1. **Push this repository to GitHub**
2. **In your target repository, create `.github/workflows/cody-review.yml`:**
   ```yaml
   name: CODY AI Code Review
   on:
     pull_request:
       types: [opened, synchronize]
   jobs:
     ai-review:
       runs-on: ubuntu-latest
       steps:
         - uses: actions/checkout@v4
         - uses: your-username/cody@main  # Replace with your repo
           with:
             github-token: ${{ secrets.GITHUB_TOKEN }}
             llm-api-key: ${{ secrets.LLM_API_KEY }}
   ```

3. **Add LLM_API_KEY secret to target repository**

## 🧪 Testing Commands

```bash
# Run tests locally
npm test

# Run evaluation framework
npm run eval

# Type checking
npm run type-check

# Build the action
npm run build:action
```

## 🔑 Required Secrets

- `LLM_API_KEY`: Your OpenAI API key (or compatible LLM service)

## 🎛️ Configuration Options

The action supports these inputs:
- `github-token` (required): Automatically provided
- `llm-api-key` (required): Your LLM service API key
- `llm-model` (optional): Default `gpt-3.5-turbo`
- `file-patterns` (optional): Files to review
- `exclude-patterns` (optional): Files to skip
- `rules-config` (optional): JSON rules configuration

## 🎯 What CODY Reviews

- **TypeScript/JavaScript files** (`.ts`, `.tsx`, `.js`, `.jsx`)
- **Custom rules**: Currently includes `prefer-object-literals`
- **AI-powered suggestions**: Context-aware code improvements
- **Automatic PR comments**: Posted directly to your pull requests

## 🚀 Next Steps

Your CODY bot is ready to deploy! Choose Option A or B above to start getting AI-powered code reviews.

## 🤖 Example Review Output

When CODY reviews a PR, it will post comments like:

> 💡 **CODY suggests**: Consider using an object literal instead of this switch statement for better performance:
>
> ```typescript
> // Instead of:
> switch (status) {
>   case 'active': return 'green';
>   case 'pending': return 'yellow';
> }
>
> // Consider:
> const COLORS = { active: 'green', pending: 'yellow' };
> return COLORS[status];
> ```