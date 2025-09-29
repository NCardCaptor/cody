# Prefer Object Literals Over Functions/Switch Statements

## Rule Description
Use object literals with a `default` key for simple value mappings instead of functions or switch statements. This improves readability and performance.

## ❌ Bad Examples

### Functions for simple mappings:
```typescript
const getCampaignIcon = (type: string) => {
  return type === 'SMS' ? <MessageSquare className='h-4 w-4' /> : <Phone className='h-4 w-4' />;
};

// Usage
const icon = getCampaignIcon(type);
```

### Switch statements for simple mappings:
```typescript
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
```

## ✅ Good Examples

### Object literals with default key:
```typescript
const CAMPAIGN_ICON_BY_TYPE = {
  SMS: <MessageSquare className='h-4 w-4' />,
  default: <Phone className='h-4 w-4' />,
} as const;

// Usage
const icon = CAMPAIGN_ICON_BY_TYPE[type] || CAMPAIGN_ICON_BY_TYPE.default;

const COLOR_BY_STATUS = {
  active: 'bg-green-100 text-green-800',
  completed: 'bg-gray-100 text-gray-800',
  paused: 'bg-yellow-100 text-yellow-800',
  default: 'bg-gray-100 text-gray-800',
} as const;

// Usage
const color = COLOR_BY_STATUS[status.toLowerCase()] || COLOR_BY_STATUS.default;
```

## Detection Patterns
- Functions that return different values based on simple equality checks
- Switch statements with case statements that return static values
- Ternary operators with simple value mappings
- Functions named `get*` that perform simple value lookups

## Exceptions
- Complex logic that requires computation
- Dynamic values that can't be pre-computed
- Cases where the mapping logic is more than simple value assignment
