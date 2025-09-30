import axios from 'axios';

export interface LLMReviewRequest {
  code: string;
  filename: string;
  ruleViolations: string[];
  context?: string;
}

export interface LLMReviewResponse {
  suggestions: string[];
  overall_assessment: string;
  priority: 'low' | 'medium' | 'high';
}

export interface LLMConfig {
  apiKey: string;
  baseURL: string;
  model: string;
}

export class LLMService {
  private apiKey: string;
  private baseUrl: string;
  private model: string;

  constructor(config?: LLMConfig) {
    this.apiKey = config?.apiKey || process.env.LLM_API_KEY || '';
    this.baseUrl = config?.baseURL || process.env.LLM_BASE_URL || 'https://api.openai.com/v1';
    this.model = config?.model || process.env.LLM_MODEL || 'gpt-3.5-turbo';
  }

  public async reviewCode(request: LLMReviewRequest): Promise<LLMReviewResponse> {
    const prompt = this.buildReviewPrompt(request);

    try {
      const response = await axios.post(
        `${this.baseUrl}/chat/completions`,
        {
          model: this.model,
          messages: [
            {
              role: 'system',
              content: `You are a senior code reviewer with expertise in TypeScript, React, and JavaScript best practices.
                       Focus on code quality, maintainability, and adherence to established patterns.
                       Provide constructive, specific feedback with examples when possible.`,
            },
            {
              role: 'user',
              content: prompt,
            },
          ],
          temperature: 0.3,
          max_tokens: 1000,
        },
        {
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
          },
        }
      );

      const content = response.data.choices[0].message.content;
      return this.parseResponse(content);
    } catch (error) {
      console.error('Error calling LLM service:', error);
      throw new Error('Failed to get LLM review');
    }
  }

  private buildReviewPrompt(request: LLMReviewRequest): string {
    return `
Please review the following code and provide feedback:

**File:** ${request.filename}

**Code:**
\`\`\`typescript
${request.code}
\`\`\`

**Rule Violations Detected:**
${request.ruleViolations.map((violation) => `- ${violation}`).join('\n')}

${request.context ? `**Additional Context:**\n${request.context}` : ''}

Please provide:
1. Specific suggestions for improvement
2. Overall assessment of code quality
3. Priority level (low/medium/high) for addressing these issues

Format your response as JSON:
{
  "suggestions": ["suggestion 1", "suggestion 2", ...],
  "overall_assessment": "your assessment",
  "priority": "low|medium|high"
}
`;
  }

  private parseResponse(content: string): LLMReviewResponse {
    try {
      // Try to parse as JSON first
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          suggestions: parsed.suggestions || [],
          overall_assessment: parsed.overall_assessment || content,
          priority: parsed.priority || 'medium',
        };
      }
    } catch (error) {
      console.warn('Failed to parse LLM response as JSON:', error);
    }

    // Fallback to parsing plain text
    const lines = content.split('\n');
    const suggestions = lines
      .filter((line) => line.startsWith('- ') || line.match(/^\d+\./))
      .map((line) => line.replace(/^[-\d.]\s*/, ''));

    return {
      suggestions: suggestions.length > 0 ? suggestions : [content],
      overall_assessment: content,
      priority: 'medium',
    };
  }
}
