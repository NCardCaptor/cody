# Prefer Object Literals Rule

**Rule ID**: `prefer-object-literals`
**Category**: Performance & Readability
**Severity**: Warning

## Description

Detects functions and switch statements that could be replaced with object literals for better performance and readability. Object literals provide constant-time lookups and are more maintainable than switch statements or function-based mappings.

## Why This Matters

- **Performance**: Object literal lookups are O(1) vs potentially O(n) for switch statements
- **Readability**: Object literals are more declarative and easier to scan
- **Maintainability**: Adding new cases is simpler with object literals
- **Type Safety**: TypeScript can better infer types with `as const` assertions

## Examples

### ❌ Bad - Switch Statement

```typescript
const getStatusColor = (status: string) => {
  switch (status.toLowerCase()) {
    case 'active':
      return 'bg-green-100 text-green-800';
    case 'completed':
      return 'bg-gray-100 text-gray-800';
    case 'pending':
      return 'bg-yellow-100 text-yellow-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};
```

### ❌ Bad - Function with Multiple Conditionals

```typescript
function getPriorityLevel(score: number): string {
  if (score >= 90) return 'high';
  if (score >= 70) return 'medium';
  if (score >= 50) return 'low';
  return 'none';
}
```

### ✅ Good - Object Literal

```typescript
const STATUS_COLORS = {
  active: 'bg-green-100 text-green-800',
  completed: 'bg-gray-100 text-gray-800',
  pending: 'bg-yellow-100 text-yellow-800',
  default: 'bg-gray-100 text-gray-800',
} as const;

const getStatusColor = (status: string) =>
  STATUS_COLORS[status.toLowerCase() as keyof typeof STATUS_COLORS] || STATUS_COLORS.default;
```

### ✅ Good - Object Literal with Ranges

```typescript
const PRIORITY_THRESHOLDS = [
  { min: 90, level: 'high' },
  { min: 70, level: 'medium' },
  { min: 50, level: 'low' },
  { min: 0, level: 'none' },
] as const;

const getPriorityLevel = (score: number): string =>
  PRIORITY_THRESHOLDS.find(({ min }) => score >= min)?.level ?? 'none';
```

## When NOT to Apply

This rule should **not** be applied when:

1. **Complex Logic**: When cases contain complex logic beyond simple value mapping
2. **Fall-through Cases**: When multiple cases share the same logic
3. **Dynamic Conditions**: When conditions are computed at runtime
4. **Side Effects**: When cases perform actions beyond returning values

### ❌ Don't Convert - Complex Logic

```typescript
// Keep as switch - complex logic in each case
switch (userAction) {
  case 'login':
    await authenticateUser(credentials);
    logActivity('user_login');
    redirectToDashboard();
    break;
  case 'logout':
    await clearSession();
    logActivity('user_logout');
    redirectToHome();
    break;
}
```

## Configuration

```yaml
rules-config: |
  {
    "prefer-object-literals": {
      "enabled": true,
      "severity": "warning",
      "minCases": 3,
      "allowComplexLogic": false
    }
  }
```

### Options

- **`enabled`** (boolean): Enable/disable the rule (default: `true`)
- **`severity`** (string): `"error"` | `"warning"` | `"info"` (default: `"warning"`)
- **`minCases`** (number): Minimum number of cases to trigger the rule (default: `3`)
- **`allowComplexLogic`** (boolean): Skip rule for complex case logic (default: `false`)

## Related Rules

- ESLint: [`prefer-object-spread`](https://eslint.org/docs/rules/prefer-object-spread)
- ESLint: [`object-shorthand`](https://eslint.org/docs/rules/object-shorthand)

## References

- [MDN: Object Initializer](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Object_initializer)
- [TypeScript: Object Types](https://www.typescriptlang.org/docs/handbook/2/objects.html)