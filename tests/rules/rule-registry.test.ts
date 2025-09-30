import { RuleRegistry } from '../../src/rules/registry/rule-registry';

describe('RuleRegistry', () => {
  let registry: RuleRegistry;

  beforeEach(() => {
    registry = RuleRegistry.getInstance();
  });

  describe('Rule Registration', () => {
    it('should have builtin rules registered', () => {
      const rules = registry.getAllRules();

      expect(rules.length).toBeGreaterThan(0);
      expect(rules.some((rule) => rule.name === 'prefer-object-literals')).toBe(true);
    });

    it('should get specific rule by name', () => {
      const rule = registry.getRule('prefer-object-literals');

      expect(rule).toBeDefined();
      expect(rule?.name).toBe('prefer-object-literals');
      expect(rule?.description).toContain('object literals');
      expect(rule?.category).toBe('performance');
      expect(rule?.severity).toBe('warning');
      expect(rule?.enabled).toBe(true);
    });

    it('should return undefined for non-existent rule', () => {
      const rule = registry.getRule('non-existent-rule');

      expect(rule).toBeUndefined();
    });
  });

  describe('Rule Filtering', () => {
    it('should get enabled rules only', () => {
      const enabledRules = registry.getEnabledRules();

      expect(enabledRules.length).toBeGreaterThan(0);
      expect(enabledRules.every((rule) => rule.enabled)).toBe(true);
    });

    it('should get rules by category', () => {
      const performanceRules = registry.getRulesByCategory('performance');

      expect(performanceRules.length).toBeGreaterThan(0);
      expect(performanceRules.every((rule) => rule.category === 'performance')).toBe(true);
    });

    it('should get available categories', () => {
      const categories = registry.getCategories();

      expect(categories).toContain('performance');
      expect(categories.length).toBeGreaterThan(0);
    });
  });

  describe('Rule Execution', () => {
    it('should run all enabled rules against code', () => {
      const code = `
        const getStatusColor = (status: string) => {
          switch (status.toLowerCase()) {
            case 'active':
              return 'bg-green-100 text-green-800';
            case 'completed':
              return 'bg-gray-100 text-gray-800';
            default:
              return 'bg-gray-100 text-gray-800';
          }
        };
      `;

      const result = registry.runRules(code, 'test.ts');

      expect(result.violations.length).toBeGreaterThan(0);
      expect(result.summary).toContain('violation');
      expect(result.ruleResults).toBeDefined();
    });

    it('should respect rule configuration', () => {
      const code = `
        const getIcon = (type: string) =>
          type === 'email' ? 'email-icon' : 'default-icon';
      `;

      // Run with rule disabled
      const config = {
        'prefer-object-literals': {
          enabled: false,
        },
      };

      const result = registry.runRules(code, 'test.ts', config);

      expect(result.violations).toHaveLength(0);
      expect(result.summary).toContain('No violations');
    });

    it('should override rule severity via configuration', () => {
      const code = `
        const getIcon = (type: string) =>
          type === 'email' ? 'email-icon' : 'default-icon';
      `;

      // Override severity to error
      const config = {
        'prefer-object-literals': {
          enabled: true,
          severity: 'error' as const,
        },
      };

      const result = registry.runRules(code, 'test.ts', config);

      expect(result.violations.length).toBeGreaterThan(0);
      expect(result.violations[0].severity).toBe('error');
    });

    it('should handle rules that throw errors gracefully', () => {
      const malformedCode = `
        const broken = (x => {
          // Missing closing brace and proper syntax
      `;

      // This should not throw, even if individual rules fail
      expect(() => {
        const result = registry.runRules(malformedCode, 'test.ts');
        expect(result).toBeDefined();
      }).not.toThrow();
    });

    it('should return empty results for clean code', () => {
      const cleanCode = `
        const BUTTON_VARIANTS = {
          primary: 'bg-blue-500',
          secondary: 'bg-gray-500',
          default: 'bg-gray-200'
        } as const;

        const getVariant = (type: string) => BUTTON_VARIANTS[type] || BUTTON_VARIANTS.default;
      `;

      const result = registry.runRules(cleanCode, 'test.ts');

      expect(result.violations).toHaveLength(0);
      expect(result.summary).toContain('No violations');
    });
  });
});
