import { RuleResult, RuleViolation } from '../../types';
import { PreferObjectLiteralsRule } from '../prefer-object-literals';

export interface Rule {
  name: string;
  description: string;
  category: string;
  severity: 'error' | 'warning' | 'info';
  enabled: boolean;
  check: (content: string, filename: string) => RuleResult;
}

export interface RuleConfig {
  [ruleName: string]: {
    enabled: boolean;
    severity?: 'error' | 'warning' | 'info';
  };
}

/**
 * Central registry for all code review rules
 * This is what gets used in production PR reviews
 */
export class RuleRegistry {
  private static instance: RuleRegistry;
  private rules: Map<string, Rule> = new Map();

  private constructor() {
    this.registerBuiltinRules();
  }

  public static getInstance(): RuleRegistry {
    if (!RuleRegistry.instance) {
      RuleRegistry.instance = new RuleRegistry();
    }
    return RuleRegistry.instance;
  }

  private registerBuiltinRules(): void {
    // Register the prefer-object-literals rule
    this.registerRule({
      name: 'prefer-object-literals',
      description: 'Prefers object literals over functions or switch statements for simple value mappings',
      category: 'performance',
      severity: 'warning',
      enabled: true,
      check: PreferObjectLiteralsRule.check
    });

    // Future rules can be added here:
    // this.registerRule({
    //   name: 'no-console-log',
    //   description: 'Disallows console.log statements in production code',
    //   category: 'best-practices',
    //   severity: 'warning',
    //   enabled: true,
    //   check: NoConsoleLogRule.check
    // });
  }

  public registerRule(rule: Rule): void {
    this.rules.set(rule.name, rule);
  }

  public getRule(name: string): Rule | undefined {
    return this.rules.get(name);
  }

  public getAllRules(): Rule[] {
    return Array.from(this.rules.values());
  }

  public getEnabledRules(): Rule[] {
    return this.getAllRules().filter(rule => rule.enabled);
  }

  /**
   * Run all enabled rules against the provided code
   */
  public runRules(content: string, filename: string, config?: RuleConfig): RuleResult {
    const allViolations: RuleViolation[] = [];
    const ruleResults: { [ruleName: string]: RuleResult } = {};
    const enabledRules = this.getEnabledRules();

    for (const rule of enabledRules) {
      // Check if rule is disabled in config
      if (config && config[rule.name] && config[rule.name].enabled === false) {
        continue;
      }

      try {
        const result = rule.check(content, filename);
        ruleResults[rule.name] = result;

        // Apply config overrides for severity
        if (config && config[rule.name] && config[rule.name].severity) {
          result.violations.forEach(violation => {
            violation.severity = config[rule.name].severity!;
          });
        }

        allViolations.push(...result.violations);
      } catch (error) {
        console.error(`Error running rule ${rule.name} on ${filename}:`, error);
        // Continue with other rules even if one fails
      }
    }

    return {
      violations: allViolations,
      summary: allViolations.length > 0
        ? `Found ${allViolations.length} violation(s) across ${Object.keys(ruleResults).length} rules`
        : 'No violations found',
      ruleResults
    };
  }

  /**
   * Get rules by category
   */
  public getRulesByCategory(category: string): Rule[] {
    return this.getAllRules().filter(rule => rule.category === category);
  }

  /**
   * Get available categories
   */
  public getCategories(): string[] {
    const categories = new Set<string>();
    this.getAllRules().forEach(rule => categories.add(rule.category));
    return Array.from(categories);
  }
}