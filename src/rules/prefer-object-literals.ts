import { parse } from '@babel/parser';
import traverse, { NodePath } from '@babel/traverse';
import * as t from '@babel/types';
import { RuleResult, RuleViolation } from '../types';

export class PreferObjectLiteralsRule {
  private static readonly RULE_NAME = 'prefer-object-literals';

  public static check(content: string, filename: string): RuleResult {
    const violations: RuleViolation[] = [];

    try {
      // Parse TypeScript/JavaScript code
      const ast = parse(content, {
        sourceType: 'module',
        plugins: ['typescript', 'jsx', 'decorators-legacy', 'classProperties', 'objectRestSpread'],
      });

      traverse(ast, {
        // Check for switch statements that could be object literals
        SwitchStatement(path) {
          const switchViolation = PreferObjectLiteralsRule.checkSwitchStatement(path);
          if (switchViolation) {
            violations.push(switchViolation);
          }
        },

        // Check for functions that could be object literals
        FunctionDeclaration(path) {
          const functionViolation = PreferObjectLiteralsRule.checkFunction(path);
          if (functionViolation) {
            violations.push(functionViolation);
          }
        },

        ArrowFunctionExpression(path) {
          const functionViolation = PreferObjectLiteralsRule.checkArrowFunction(path);
          if (functionViolation) {
            violations.push(functionViolation);
          }
        },
      });
    } catch (error) {
      console.error(`Error parsing ${filename}:`, error);
    }

    return {
      violations,
      summary:
        violations.length > 0
          ? `Found ${violations.length} violation(s) of prefer-object-literals rule`
          : 'No object literal violations found',
    };
  }

  private static checkSwitchStatement(path: NodePath<t.SwitchStatement>): RuleViolation | null {
    const node = path.node;

    // Check if switch statement only returns static values
    const cases = node.cases;
    let hasOnlyStaticReturns = true;
    let hasDefaultCase = false;

    for (const caseNode of cases) {
      if (caseNode.test === null) {
        hasDefaultCase = true;
      }

      // Check if case only contains return statements with static values
      const hasComplexLogic = caseNode.consequent.some((stmt: t.Statement) => {
        if (t.isReturnStatement(stmt)) {
          // Allow simple static returns
          return !PreferObjectLiteralsRule.isStaticValue(stmt.argument);
        }
        // Disallow other statement types (loops, conditions, etc.)
        return !t.isBreakStatement(stmt);
      });

      if (hasComplexLogic) {
        hasOnlyStaticReturns = false;
        break;
      }
    }

    if (hasOnlyStaticReturns && cases.length >= 2 && hasDefaultCase) {
      return {
        rule: PreferObjectLiteralsRule.RULE_NAME,
        message:
          'Switch statement with simple value returns should be replaced with object literal',
        line: node.loc?.start.line || 0,
        column: node.loc?.start.column,
        severity: 'warning',
        suggestion: 'Replace switch statement with object literal using a default key pattern',
      };
    }

    return null;
  }

  private static checkFunction(path: NodePath<t.FunctionDeclaration>): RuleViolation | null {
    const node = path.node;

    // Check for getter-style function names
    if (!node.id || !node.id.name.startsWith('get')) {
      return null;
    }

    return PreferObjectLiteralsRule.checkFunctionBody(node, node.id.name);
  }

  private static checkArrowFunction(
    path: NodePath<t.ArrowFunctionExpression>
  ): RuleViolation | null {
    const parent = path.parent;

    // Check if arrow function is assigned to a variable with getter-style name
    if (t.isVariableDeclarator(parent) && t.isIdentifier(parent.id)) {
      const name = parent.id.name;
      if (name.startsWith('get')) {
        return PreferObjectLiteralsRule.checkFunctionBody(path.node, name);
      }
    }

    return null;
  }

  private static checkFunctionBody(node: t.Function, functionName: string): RuleViolation | null {
    // Check if function body contains simple conditional returns
    if (t.isBlockStatement(node.body)) {
      const statements = node.body.body;

      // Look for pattern: single return with ternary or simple if-else
      if (statements.length === 1 && t.isReturnStatement(statements[0])) {
        const returnArg = statements[0].argument;

        if (t.isConditionalExpression(returnArg)) {
          // Check if both consequent and alternate are static values
          if (
            PreferObjectLiteralsRule.isStaticValue(returnArg.consequent) &&
            PreferObjectLiteralsRule.isStaticValue(returnArg.alternate)
          ) {
            return {
              rule: PreferObjectLiteralsRule.RULE_NAME,
              message: `Function '${functionName}' with simple value mapping should be replaced with object literal`,
              line: node.loc?.start.line || 0,
              column: node.loc?.start.column,
              severity: 'warning',
              suggestion: 'Replace function with object literal using a default key pattern',
            };
          }
        }
      }
    }

    // Check arrow function with direct conditional expression
    if (t.isConditionalExpression(node.body)) {
      if (
        PreferObjectLiteralsRule.isStaticValue(node.body.consequent) &&
        PreferObjectLiteralsRule.isStaticValue(node.body.alternate)
      ) {
        return {
          rule: PreferObjectLiteralsRule.RULE_NAME,
          message: `Function '${functionName}' with simple value mapping should be replaced with object literal`,
          line: node.loc?.start.line || 0,
          column: node.loc?.start.column,
          severity: 'warning',
          suggestion: 'Replace function with object literal using a default key pattern',
        };
      }
    }

    return null;
  }

  private static isStaticValue(node: t.Node | null | undefined): boolean {
    return (
      t.isStringLiteral(node) ||
      t.isNumericLiteral(node) ||
      t.isBooleanLiteral(node) ||
      t.isNullLiteral(node) ||
      t.isJSXElement(node) ||
      t.isTemplateLiteral(node) ||
      (t.isObjectExpression(node) &&
        node.properties.every(
          (prop: t.ObjectMethod | t.ObjectProperty | t.SpreadElement) =>
            t.isObjectProperty(prop) && PreferObjectLiteralsRule.isStaticValue(prop.value)
        ))
    );
  }
}
