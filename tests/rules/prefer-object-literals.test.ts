import { PreferObjectLiteralsRule } from '../../src/rules/prefer-object-literals';

describe('PreferObjectLiteralsRule', () => {
  describe('Switch Statement Detection', () => {
    it('should detect switch statement with static returns', () => {
      const code = `
        const getStatusColor = (status: string) => {
          switch (status.toLowerCase()) {
            case 'active':
              return 'bg-green-100 text-green-800';
            case 'completed':
              return 'bg-gray-100 text-gray-800';
            case 'paused':
              return 'bg-yellow-100 text-yellow-800';
            default:
              return 'bg-gray-100 text-gray-800';
          }
        };
      `;

      const result = PreferObjectLiteralsRule.check(code, 'test.ts');

      expect(result.violations).toHaveLength(1);
      expect(result.violations[0].rule).toBe('prefer-object-literals');
      expect(result.violations[0].message).toContain('Switch statement');
      expect(result.violations[0].severity).toBe('warning');
    });

    it('should not flag switch statement with complex logic', () => {
      const code = `
        const processOrderStatus = (status: string, timestamp: number) => {
          switch (status) {
            case 'pending':
              return { message: 'Processing...', eta: Date.now() + 3600000 };
            case 'shipped':
              const daysInTransit = Math.floor((Date.now() - timestamp) / 86400000);
              return { message: \`Shipped \${daysInTransit} days ago\`, eta: timestamp + 604800000 };
            case 'delivered':
              return { message: 'Delivered', eta: timestamp };
            default:
              return { message: 'Unknown status', eta: null };
          }
        };
      `;

      const result = PreferObjectLiteralsRule.check(code, 'test.ts');

      expect(result.violations).toHaveLength(0);
    });

    it('should not flag switch statement without default case', () => {
      const code = `
        const getColor = (status: string) => {
          switch (status) {
            case 'active':
              return 'green';
            case 'inactive':
              return 'red';
          }
        };
      `;

      const result = PreferObjectLiteralsRule.check(code, 'test.ts');

      expect(result.violations).toHaveLength(0);
    });
  });

  describe('Function Detection', () => {
    it('should detect getter function with ternary operator', () => {
      const code = `
        const getCampaignIcon = (type: string) => {
          return type === 'SMS' ? <MessageSquare className='h-4 w-4' /> : <Phone className='h-4 w-4' />;
        };
      `;

      const result = PreferObjectLiteralsRule.check(code, 'test.tsx');

      expect(result.violations).toHaveLength(1);
      expect(result.violations[0].rule).toBe('prefer-object-literals');
      expect(result.violations[0].message).toContain('getCampaignIcon');
      expect(result.violations[0].message).toContain('simple value mapping');
    });

    it('should detect arrow function with direct ternary', () => {
      const code = `
        const getThemeIcon = (theme: string) =>
          theme === 'dark' ? '🌙' : '☀️';
      `;

      const result = PreferObjectLiteralsRule.check(code, 'test.ts');

      expect(result.violations).toHaveLength(1);
      expect(result.violations[0].message).toContain('getThemeIcon');
    });

    it('should not flag functions without getter naming pattern', () => {
      const code = `
        const calculateDiscount = (user: User, product: Product) => {
          if (user.isPremium && product.category === 'electronics') {
            return Math.min(product.price * 0.2, 100);
          }
          return 0;
        };
      `;

      const result = PreferObjectLiteralsRule.check(code, 'test.ts');

      expect(result.violations).toHaveLength(0);
    });

    it('should not flag complex getter functions', () => {
      const code = `
        const getUserPermissions = (user: User) => {
          return user.role === 'admin' ?
            calculateAdminPermissions(user) :
            getBasicPermissions(user);
        };
      `;

      const result = PreferObjectLiteralsRule.check(code, 'test.ts');

      expect(result.violations).toHaveLength(0);
    });
  });

  describe('Edge Cases', () => {
    it('should handle malformed code gracefully', () => {
      const code = `
        const broken = (x => {
          // Missing closing brace
      `;

      const result = PreferObjectLiteralsRule.check(code, 'test.ts');

      expect(result.violations).toHaveLength(0);
      expect(result.summary).toBe('No object literal violations found');
    });

    it('should handle empty files', () => {
      const result = PreferObjectLiteralsRule.check('', 'test.ts');

      expect(result.violations).toHaveLength(0);
      expect(result.summary).toBe('No object literal violations found');
    });

    it('should work with already correct object literal pattern', () => {
      const code = `
        const CAMPAIGN_ICON_BY_TYPE = {
          SMS: <MessageSquare className='h-4 w-4' />,
          default: <Phone className='h-4 w-4' />,
        } as const;

        const COLOR_BY_STATUS = {
          active: 'bg-green-100 text-green-800',
          completed: 'bg-gray-100 text-gray-800',
          paused: 'bg-yellow-100 text-yellow-800',
          default: 'bg-gray-100 text-gray-800',
        } as const;
      `;

      const result = PreferObjectLiteralsRule.check(code, 'test.ts');

      expect(result.violations).toHaveLength(0);
    });
  });

  describe('Static Value Detection', () => {
    it('should detect JSX as static values', () => {
      const code = `
        const getIcon = (type: string) =>
          type === 'email' ? <EmailIcon /> : <PhoneIcon />;
      `;

      const result = PreferObjectLiteralsRule.check(code, 'test.tsx');

      expect(result.violations).toHaveLength(1);
    });

    it('should detect template literals as static values', () => {
      const code = `
        const getMessage = (status: string) =>
          status === 'success' ? \`Operation successful\` : \`Operation failed\`;
      `;

      const result = PreferObjectLiteralsRule.check(code, 'test.ts');

      expect(result.violations).toHaveLength(1);
    });
  });
});
