# LLM Context Document - PAM Dashboard UI

This document provides coding standards and patterns for AI assistants working with the PAM Dashboard UI codebase. Follow these guidelines when refactoring, reviewing, or writing code.

## 🚨 THE #1 REFACTORING RULE: EXTRACT ONE → REPLACE IMMEDIATELY → REPEAT 🚨

**⚠️ THE MOST CRITICAL RULE IN THIS ENTIRE DOCUMENT:**

**When extracting components based on logical separation of concerns, NEVER create multiple component files without immediately replacing each one in the original file.**

## 🔥 MANDATORY SEQUENTIAL EXTRACTION PROCESS 🔥

**EACH COMPONENT EXTRACTION MUST FOLLOW THESE 3 STEPS IN EXACT ORDER:**

1. **CREATE** the new component file with extracted JSX and logic
2. **DELETE** the legacy code from the original file (the JSX that was extracted)
3. **IMPORT** and use the new component in the original file

**⚠️ NEVER SKIP STEP 2** - If you create a file but don't delete the original JSX, the extraction FAILED.

**✅ CORRECT SEQUENCE:**

- Create component-1.tsx with Card JSX → DELETE original Card JSX → Import & use component-1 → Create component-2.tsx → DELETE original component-2 JSX → Import & use component-2

**❌ WRONG - SIMULTANEOUS OPERATIONS:**

- Create component-1.tsx, component-2.tsx, component-3.tsx → Try to replace all at once → Original file unchanged (TOTAL FAILURE)

**❌ WRONG - MISSING DELETION:**

- Create component-1.tsx → Import component-1 → Original JSX still exists (INCOMPLETE FAILURE)

**🔥 If original file still contains component logic after "extraction", you did NOT extract - you only created unused files.**

## 🚨 CRITICAL: MANDATORY QUALITY ASSURANCE 🚨

**⚠️ BEFORE DOING ANYTHING: ALL code changes MUST pass `npm run tsc && npm run lint` before being marked complete. If these commands show ANY errors, the work is FAILED and INCOMPLETE. No exceptions.**

## Core Technologies & Patterns

### API Calls - Always Use React Query Hooks

**❌ NEVER do this:**

```typescript
const [data, setData] = useState(null);
const [loading, setLoading] = useState(false);
const [error, setError] = useState(null);

useEffect(() => {
  setLoading(true);
  fetch('/api/tasks')
    .then((res) => res.json())
    .then(setData)
    .catch(setError)
    .finally(() => setLoading(false));
}, []);
```

**✅ ALWAYS do this:**

```typescript
// Create a custom hook in src/hooks/api/[feature]/use-[action]-api.ts
const { data, isLoading, error } = useGetTasksApi();
```

**Rule**: All API calls must be wrapped in custom hooks that internally use React Query. Never use useEffect + fetch directly.

### Styling - Tailwind CSS Only

**❌ NEVER do this:**

```typescript
<button style={{ backgroundColor: '#007bff', padding: '8px 16px' }}>
```

**✅ ALWAYS do this:**

```typescript
<button className="bg-primary text-primary-foreground px-4 py-2 rounded-md hover:bg-primary/90 md:px-6">
```

**Rule**: Use Tailwind CSS classes exclusively. No inline styles. Keep existing hardcoded values as they are - do not replace them with design tokens.

### User Interactions - Prefer onMouseDown

**❌ Avoid:**

```typescript
<button onClick={handleClick}>
```

**✅ Prefer:**

```typescript
<button onMouseDown={handleClick}>
```

**Rule**: Use `onMouseDown` instead of `onClick` when possible for better user experience.

### Tooltips - Use HoverTooltip for Hover Tooltips

**❌ NEVER do this:**

```typescript
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

<TooltipProvider>
  <Tooltip>
    <TooltipTrigger asChild>
      <Info className='h-4 w-4 cursor-pointer' />
    </TooltipTrigger>
    <TooltipContent>
      <p>This is tooltip content</p>
    </TooltipContent>
  </Tooltip>
</TooltipProvider>
```

**❌ NEVER do this in composition components:**

```typescript
// ❌ BAD: Adding TooltipProvider wrapper in composition components
export default function CompositionComponent() {
  return (
    <TooltipProvider>  {/* ❌ Remove this wrapper */}
      <div>
        <IndividualCard /> {/* Each card should handle its own tooltips */}
        <IndividualCard />
      </div>
    </TooltipProvider>
  );
}
```

**✅ ALWAYS do this:**

```typescript
import HoverTooltip from '@/components/hover-tooltip/hover-tooltip';

<HoverTooltip content="This is tooltip content">
  <Info className='h-4 w-4 cursor-pointer' />
</HoverTooltip>
```

**✅ ALWAYS do this in individual components:**

```typescript
// ✅ GOOD: Each individual component handles its own tooltips
export default function IndividualCard({ title, tooltip }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {tooltip && (
          <HoverTooltip content={tooltip}>
            <Info className='h-4 w-4 cursor-pointer' />
          </HoverTooltip>
        )}
      </CardHeader>
    </Card>
  );
}

// ✅ GOOD: Composition component with no tooltip wrapper
export default function CompositionComponent() {
  return (
    <div>
      <IndividualCard title="Card 1" tooltip="Tooltip 1" />
      <IndividualCard title="Card 2" tooltip="Tooltip 2" />
    </div>
  );
}
```

**Rule**: Use `HoverTooltip` component from `@/components/hover-tooltip/hover-tooltip` instead of manually managing `TooltipProvider`, `Tooltip`, `TooltipTrigger`, and `TooltipContent` for hover tooltips. The HoverTooltip component provides a cleaner API and handles the provider setup automatically. **NEVER add TooltipProvider wrappers in composition components - each individual component should handle its own tooltips with HoverTooltip.**

### Popup State Management - Always Use usePopup

**❌ NEVER do this:**

```typescript
// Don't directly use PopoverProvider without the hook
const MyComponent = () => {
  // Manual popup state management
  const [isOpen, setIsOpen] = useState(false);
  // ...
};
```

**✅ ALWAYS do this:**

```typescript
// Use usePopup hook for popup state management
const MyComponent = () => {
  const { openPopup, closePopup, isPopupOpen } = usePopup();
  // ...
};
```

**Rule**: When using `PopoverProvider`, always access state through the `usePopup` hook.

### Object Literals Over Functions/Switch Statements

**❌ AVOID functions for simple mappings:**

```typescript
const getCampaignIcon = (type: string) => {
  return type === 'SMS' ? <MessageSquare className='h-4 w-4' /> : <Phone className='h-4 w-4' />;
};

// Usage
const icon = getCampaignIcon(type);
```

**❌ AVOID switch statements for simple mappings:**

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

**✅ PREFER object literals:**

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

**Rule**: Use object literals with a `default` key for simple value mappings instead of functions or switch statements. This improves readability and performance.

### Form Validation - React Hook Form + Zod

**✅ Standard pattern:**

```typescript
const formSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

const form = useForm<z.infer<typeof formSchema>>({
  resolver: zodResolver(formSchema),
});
```

**Rule**: Always use React Hook Form with Zod for form handling and validation.

## File Organization & Naming

### Folder Structure

```
src/hooks/api/[feature]/use-[action]-api.ts  # API hooks
src/components/[kebab-case-name]/            # Components
src/app/()[page-name]/                       # Pages (App Router)
```

### Naming Conventions

- **Folders**: kebab-case (`call-detail-messages/`)
- **Components**: PascalCase (`CallDetailMessages.tsx`)
- **Hooks**: camelCase with `use` prefix (`useGetTasksApi`)
- **API hooks**: `use-[action]-api.ts` format

## Error Handling

**❌ Don't manually handle common errors:**

```typescript
const { data, error } = useGetTasksApi();
if (error) {
  toast.error('Something went wrong'); // Already handled automatically!
}
```

**✅ Let React Query handle it:**

```typescript
const { data, error } = useGetTasksApi();
// Error notifications are automatic
```

**Rule**: API hooks automatically show error notifications. Don't duplicate error handling.

## Debug Logging

**✅ Standard console.log format:**

```typescript
// Always use domain.function pattern with object parameter
console.log('[domain.functionName]', {
  param1,
  param2,
  contextData,
});

// Examples across different domains
console.log('[auth.validateToken]', {
  tokenLength: token?.length,
  isExpired,
  userId,
});

console.log('[reporting.fetchTrends]', {
  duration,
  selectedDates,
  clientId,
});

console.log('[dashboard.loadMetrics]', {
  timeRange,
  orgId,
  cached,
});
```

**❌ Avoid verbose or unstructured logging:**

```typescript
console.log('🔍 Frontend - trends API request:', { many, nested, objects });
console.log(`Fetching data for ${duration} with dates ${selectedDates}`);
console.log(data); // No context
```

**Rule**: Use `console.log('[domain.function]', { data })` format for all debug logging. Domain should match the folder/feature name. Keep logged data flat and relevant.

## Loading States

Use appropriate loading states:

- `isLoading`: First load only (use for skeletons)
- `isFetching`: Any fetch operation (use for refresh indicators)
- `isPending`: Mutations (use for button disabled states)

## Authentication & Permissions

**✅ Clear role-based checks:**

```typescript
const { user } = useAuth();
const isAdmin = user?.role === 'Admin';

if (isAdmin) {
  return <AdminOnlyButton />;
}
```

**❌ Complex permission logic:**

```typescript
if (user?.isPamAdmin || user?.role === 'SuperAdmin' || user?.permissions?.includes('admin')) {
```

## Component Patterns

### 🚨 CRITICAL: Component Extraction Pattern (THE MOST IMPORTANT PATTERN)

**⚠️ This is the #1 cause of refactoring failures. Read this carefully:**

**✅ CORRECT Extraction Sequence:**

```
1. Identify component to extract (specific lines in original file)
2. Create component file with extracted JSX + logic
3. IMMEDIATELY add import to original file
4. IMMEDIATELY replace original JSX with <ComponentName />
5. IMMEDIATELY delete original inline JSX
6. Verify original file line count decreased
7. ONLY THEN move to next component
```

**❌ WRONG - Batch Creation (GUARANTEED FAILURE):**

```
1. Create component-1.tsx ✅
2. Create component-2.tsx ❌ STOP! Replace component-1 first
3. Create component-3.tsx ❌ DISASTER! Original file still has all JSX
4. Original file: 2000 lines unchanged ❌ TOTAL FAILURE
```

**🔥 THE GOLDEN RULE: ONE COMPONENT OUT → ONE REPLACEMENT IN → REPEAT**

### API Hook Pattern

**Hook File Structure:**

- **One hook per file** with default export
- **Fetch/mutate function** should be in the same file on top of the hook
- **Co-locate logic** related to that specific API call

```typescript
// hooks/api/[feature]/use-[action]-api.ts

// Fetch function at top of file
async function fetchTasks(token: string, clientOrgId: string): Promise<Task[]> {
  const response = await axiosInstance.get(`/clients/${clientOrgId}/tasks`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
}

// Hook as default export
export default function useGetTasksApi() {
  const { token, clientInfo } = useAuth();

  return useQuery({
    queryKey: ['tasks', clientInfo?.clientOrgId],
    queryFn: () => fetchTasks(token, clientInfo?.clientOrgId),
    enabled: !!token && !!clientInfo?.clientOrgId,
  });
}
```

### Context Hook Pattern

```typescript
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
```

## File Organization & Component Structure

### Constants

- **Naming**: Use ALL_CAPS (e.g., `THIS_CONSTANT`)
- **Location**: Same file if only used there, otherwise in `src/constants/`
- **File naming**: One file per constant, use kebab-case (e.g., `THIS_CONSTANT` → `this-constant.ts`)
- **Export**: Always `export const`, never default export

```typescript
// src/constants/api-timeout.ts
export const API_TIMEOUT = 5000;
```

### Regex Patterns

- **Location**: All regex should go in `src/constants/regex/` folder
- **Check existing**: Always check if regex already exists before creating new one
- **Naming**: Follow same conventions as constants (kebab-case files, ALL_CAPS exports)

```typescript
// src/constants/regex/email-regex.ts
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
```

### Utility Functions

- **Co-location**: Live next to the file where they are used if single-use
- **Shared utilities**: Move to `src/lib/` if used by multiple sections across the entire app
- **Domain-specific utilities**: If utilities are only used within one domain, place in `src/hooks/api/[domain]/utils/`
- **Functional Cohesion**: Break up utilities when they handle multiple unrelated concerns
- **Single Purpose**: Each utility should have a single, clear responsibility
- **Factory functions**: **ALWAYS** move to their own file in appropriate utils folder (e.g., `create-[domain]-hook.ts`)
- **⚠️ CRITICAL**: Never leave factory functions in main utility files - they should be isolated
- **Domain Separation**: Group utilities by business domain, not by technical implementation
- **With documentation**: If function has README, put in own folder with README next to it
- **Naming**: Follow kebab-case file naming (e.g., `formatPhoneNumber` → `format-phone-number.ts`)
- **File organization**: **ONE FUNCTION PER FILE** - Each utility function should be in its own file
- **🚨 NO RE-EXPORT FILES**: Components must import directly from utils/ - no main utility re-export files allowed
- **🚨 CRITICAL**: Split utilities by logical concern, not arbitrary size (e.g., separate data transformation from validation logic)

```typescript
// ❌ WRONG - Don't create re-export utility files
// src/hooks/api/[domain]/[domain]-utils.ts
export { createDomainHook } from './utils/create-domain-hook';
export { buildDomainParams } from './utils/api-client';

// ✅ CORRECT - Import directly from utils in components
// src/hooks/api/[domain]/use-get-[entity]-api.ts
import { createDomainHook } from './utils/create-domain-hook';
import { buildDomainParams } from './utils/api-client';

// src/lib/format-phone-number.ts (used across multiple domains)
export function formatPhoneNumber(phone: string): string {
  // ...
}

// src/hooks/api/[domain]/utils/build-domain-params.ts (only used by domain hooks)
export function buildDomainParams(params: DomainApiParams): URLSearchParams {
  // ...
}

// src/hooks/api/[domain]/utils/create-domain-hook.ts (domain-specific factory)
export function createDomainHook<TData>(config: DomainHookConfig<TData>) {
  // Factory function for creating standardized hooks within specific domain
}
```

### 🚨 CRITICAL: AVOID CONSOLIDATED UTILITY FILES 🚨

**⚠️ NEVER consolidate multiple utility functions into one file - even if they seem related!**

**❌ WRONG - Consolidated utility file pattern (causes import/linting errors):**

```typescript
// ❌ BAD: src/hooks/api/reporting/reporting-utils.ts (multiple functions in one file)
export const buildReportingParams = (params: ReportingApiParams) => { ... };
export const makeReportingRequest = async <T>(endpoint: string, ...) => { ... };
export const getReportingQueryOptions = () => ({ ... });
export const logReportingRequest = (endpoint: string, ...) => { ... };
export const logReportingResponse = <T>(endpoint: string, ...) => { ... };
export function createReportingHook<TData>(config: ReportingHookConfig<TData>) { ... }
export interface ReportingApiParams { ... }
export interface AuthenticatedRequestContext { ... }

// ❌ BAD: Components importing from consolidated file
import { createReportingHook, buildReportingParams } from './reporting-utils';
```

**✅ CORRECT - Individual utility files:**

```typescript
// ✅ GOOD: utils/build-reporting-params.ts (ONE FUNCTION ONLY)
export const buildReportingParams = (params: ReportingApiParams) => { ... };

// ✅ GOOD: utils/create-reporting-hook.ts (FACTORY FUNCTION ISOLATED)
export function createReportingHook<TData>(config: ReportingHookConfig<TData>) { ... }

// ✅ GOOD: utils/make-reporting-request.ts (ONE FUNCTION ONLY)
export const makeReportingRequest = async <T>(endpoint: string, ...) => { ... };

// ✅ GOOD: types/reporting-api-params.ts (ONE TYPE PER FILE)
export interface ReportingApiParams { ... }

// ✅ GOOD: Components importing directly from individual files
import { createReportingHook } from './utils/create-reporting-hook';
import { buildReportingParams } from './utils/build-reporting-params';
import { ReportingApiParams } from './types/reporting-api-params';
```

**🚨 Why consolidated files cause errors:**

1. **Import consistency issues** - Some hooks import from consolidated file, others don't
2. **Linting errors** - Unused imports when multiple functions exported from one file
3. **Violates ONE FUNCTION PER FILE rule** - Makes code harder to maintain
4. **Factory function pollution** - Factory functions should be isolated, not mixed with other utilities
5. **Type organization issues** - Types and utilities shouldn't be in the same file

**🔥 MANDATORY: If you see a consolidated utility file during refactoring:**

1. **IMMEDIATELY split it** into individual files in utils/ folder
2. **Move types** to separate types/ folder
3. **Isolate factory functions** into their own files
4. **Update all imports** to reference individual files directly
5. **Remove the consolidated file** entirely

### 🚨 CRITICAL REFACTORING PATTERNS 🚨

**When refactoring domain utilities:**

1. **✅ CORRECT Structure:**

```
src/hooks/api/[domain]/
├── types/
│   └── [domain]-api-params.ts    # Domain-specific types
├── utils/
│   ├── create-[domain]-hook.ts   # Factory function ONLY
│   ├── api-client.ts             # API request logic
│   ├── logging.ts                # Logging utilities
│   └── params-builder.ts         # URL parameter building
└── [individual-hook-files].ts    # One hook per file, import directly from utils/
```

2. **❌ WRONG - What NOT to do:**

```
src/hooks/api/[domain]/
├── utils/
│   ├── [util-files].ts
│   └── [domain]-types.ts         # ❌ Types should be in types/ folder
├── [domain]-utils.ts             # ❌ NO re-export files allowed
└── [individual-hook-files].ts    # ❌ Import from utils/, not re-export file
```

**🔥 MANDATORY CHECKS After Domain Refactoring:**

- [ ] **Factory functions isolated in own files**
- [ ] **NO main utility re-export files (components import directly from utils/)**
- [ ] **All consuming components still work (check imports/exports)**
- [ ] **Iterative QA: tsc → lint → repeat until both pass, then format**
- [ ] **Remove unused variables in components that import refactored hooks**

### Number Formatting

- **Always use `applyMask`**: For all number display formatting, use `src/lib/apply-mask.ts`
- **Check existing masks**: Review available mask types before implementing custom formatting
- **Add new masks**: If needed mask doesn't exist, add new mask types to the Mask type union

```typescript
// ❌ Don't do custom number formatting
const formatted = `$${num.toLocaleString()}`;

// ✅ Use applyMask with appropriate mask
import { applyMask } from '@/lib/apply-mask';
const formatted = applyMask(num, '$#');
```

### Skeletons

- **Location**: Live in own file next to the component they represent
- **Structure**: Ideally inside folder containing both component and skeleton
- **Pattern**: Follow look and feel of `dashboard-card-skeleton.tsx`
- **Layout**: Maintain the layout structure of the component they represent

```typescript
// src/components/my-card/my-card-skeleton.tsx
export default function MyCardSkeleton() {
  return (
    <Card className='h-[136px] w-full'>
      <CardHeader>
        <Skeleton className='h-4 w-[120px] bg-gray-200' />
      </CardHeader>
      <CardContent>
        <Skeleton className='h-7 w-[100px] bg-gray-200' />
      </CardContent>
    </Card>
  );
}
```

### Component Composition & Separation of Concerns

**REFACTORING SHOULD BE DRIVEN BY LOGICAL CONCERNS, NOT FILE SIZE:**

- **Single Responsibility**: Extract when a component handles multiple unrelated concerns
- **Logical Grouping**: Group related functionality (e.g., all summary cards, all charts)
- **Reusability**: Extract when patterns repeat 2+ times OR when complex logic warrants isolation
- **Data Flow Clarity**: Separate data fetching, processing, and presentation concerns
- **State Management**: Isolate stateful logic from pure presentation components
- **Business Logic**: Extract domain-specific calculations and transformations
- **Visual Cohesion**: Group components by visual/functional relationship, not arbitrary size limits

**WHEN TO EXTRACT COMPONENTS:**

1. **Multiple Responsibilities**: Component handles both data processing AND presentation
2. **Repeated Patterns**: Same JSX structure appears multiple times
3. **Complex Interactions**: Components with significant state management or event handling
4. **Domain Logic**: Business-specific calculations or transformations
5. **Composition Opportunities**: When smaller components can be combined meaningfully
6. **Testing Isolation**: When component logic needs independent testing

**STRUCTURE PRINCIPLES:**

- **DRY First**: Create generic/reusable components, then composition components that use them
- **Logical Folders**: Organize by feature domain, not implementation details
- **Clear Interfaces**: Components should have clean props interfaces
- **Minimal Dependencies**: Reduce coupling between extracted components

**✅ Good DRY Pattern:**

```typescript
// 1. Create generic component first
// [domain]-summary-card/[domain]-summary-card.tsx
export interface SummaryCardProps {
  title: string;
  value: string | number;
  description?: string;
  subtitle?: string;
  tooltip?: string;
}

export default function DomainSummaryCard({ title, value, description, subtitle, tooltip }: SummaryCardProps) {
  return (
    <Card className='relative'>
      <CardHeader className='pb-2'>
        <CardTitle>{title}</CardTitle>
        {tooltip && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Info className='absolute right-3 top-3 h-4 w-4 cursor-pointer' />
            </TooltipTrigger>
            <TooltipContent><p>{tooltip}</p></TooltipContent>
          </Tooltip>
        )}
      </CardHeader>
      <CardContent>
        <div className='text-[28px] font-medium'>{applyMask(value)}</div>
        {subtitle && <div className='mt-4 border-t pt-3'><span>{subtitle}</span></div>}
      </CardContent>
    </Card>
  );
}

// 2. Then create composition component using the generic one
// [domain]-summary-cards/[domain]-summary-cards.tsx
export default function DomainSummaryCards({ summaryData, totalItems }: Props) {
  return (
    <div className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'>
      <DomainSummaryCard
        title="Total Items"
        value={totalItems}
        tooltip="The total number of items"
        subtitle={`${processed} Processed • ${pending} Pending`}
      />
      <DomainSummaryCard
        title="Active Items"
        value={summaryData?.active_items ?? 0}
        tooltip="Number of currently active items"
        subtitle={`${percentage}% of Total Items`}
      />
      {/* More cards using the same generic component */}
    </div>
  );
}
```

**❌ Bad - Repeated patterns:**

```typescript
// Don't repeat the same Card structure multiple times
<Card className='relative'>
  <CardHeader className='pb-2'>
    <CardTitle>Title 1</CardTitle>
    {/* Same structure repeated */}
  </CardHeader>
  <CardContent>
    {/* Same structure repeated */}
  </CardContent>
</Card>
<Card className='relative'>
  <CardHeader className='pb-2'>
    <CardTitle>Title 2</CardTitle>
    {/* Same structure repeated */}
  </CardHeader>
</Card>
```

### Constants Co-location

- **Chart configs**: Move constants to the specific chart component file that uses them
- **ALL_CAPS naming**: All constants must use ALL_CAPS naming
- **Co-locate with usage**: Move constants close to where they're used for better context

```typescript
// ❌ Bad - constants at top of large file
const volumeChartConfig = {
  // Should be VOLUME_CHART_CONFIG
  on_hours_calls: {
    label: 'On Hours',
    color: 'hsl(var(--chart-1))',
  },
};

// ✅ Good - in specific chart component file
// volume-chart/volume-chart.tsx
const VOLUME_CHART_CONFIG = {
  on_hours_calls: {
    label: 'On Hours',
    color: 'hsl(var(--chart-1))',
  },
  after_hours_calls: {
    label: 'After Hours',
    color: 'hsl(var(--chart-2))',
  },
};
```

**Generic DRY Structure Pattern (adaptable to any domain):**

**Location Decision Rules:**

- **Cross-domain components** (used by 2+ domains) → `src/components/` (root level)
- **Domain-specific components** (used by 1 domain only) → `src/app/[domain]/` (nested in domain)

```
# CROSS-DOMAIN COMPONENTS (src/components/)
src/components/
├── generic-card/                    # Used by reporting, dashboard, profile
│   ├── generic-card.tsx
│   └── generic-card-skeleton.tsx
├── analysis-section/                # Used by multiple domains
│   ├── analysis-section.tsx
│   └── analysis-section-skeleton.tsx
└── data-list/                       # Used across domains
    ├── data-list.tsx
    └── data-list-skeleton.tsx

# DOMAIN-SPECIFIC COMPONENTS (src/app/[domain]/)
src/app/[domain]/
├── [domain]-[generic-item]/         # Step 1: Domain-specific generic component
│   ├── [domain]-[generic-item].tsx
│   └── [domain]-[generic-item]-skeleton.tsx
├── [domain]-[plural-items]/         # Step 2: Composition using domain generic
│   ├── [domain]-[plural-items].tsx
│   └── [domain]-[plural-items]-skeleton.tsx
├── [specific-chart]/                # Step 3: Specific components with constants
│   ├── [specific-chart].tsx
│   └── [specific-chart]-skeleton.tsx
└── [feature-section]/               # Step 4: Domain-specific patterns
    ├── [feature-section].tsx
    └── [feature-section]-skeleton.tsx
```

**Examples across different domains:**

**Cross-Domain (in `src/components/`):**

```
src/components/
├── data-card/                       # Used by reporting, dashboard, profile
├── info-section/                    # Used by settings, profile, admin
└── metric-display/                  # Used by reporting, dashboard, analytics
```

**Domain-Specific (in `src/app/[domain]/`):**

```
src/app/[domain]/
├── [domain]-summary-card/          # Only used in this domain
├── [domain]-summary-cards/
└── [domain]-specific-chart/

src/app/dashboard/
├── dashboard-metric-card/           # Only used in dashboard
├── dashboard-metric-cards/
└── performance-chart/

src/app/settings/
├── setting-option-card/             # Only used in settings
├── setting-option-cards/
└── preference-section/
```

**Decision Rule:**

- **Used by 2+ domains** → `src/components/` (cross-domain)
- **Used by 1 domain only** → `src/app/[domain]/` (domain-specific)

### Suspense Usage

- **Wrap async components**: Use React Suspense around components that fetch data or load asynchronously
- **Provide fallbacks**: Always provide appropriate loading fallbacks (skeletons, spinners)
- **Co-locate boundaries**: Place Suspense boundaries close to components that need them
- **Avoid over-wrapping**: Don't wrap entire pages unless necessary - use granular boundaries

```typescript
// ✅ Good - granular Suspense with skeleton fallback
<Suspense fallback={<DashboardCardSkeleton />}>
  <DashboardCard />
</Suspense>

// ❌ Avoid - no fallback or overly broad wrapping
<Suspense>
  <EntirePage />
</Suspense>
```

### TypeScript Types Management

- **Source from API hooks**: Types should mostly come from `src/hooks/api/` folder
- **Co-locate single-use types**: If a type is used only by one file, declare it in that file instead of creating a separate type file
- **Types folder for domain types**: When types are used by multiple files within a domain, create a `types/` folder at the domain level (e.g., `src/hooks/api/[domain]/types/`)
- **Cross-domain types**: If types are shared across multiple domains, place in `src/types/` at the project root
- **Export for children**: Parent components should export types for child components to import
- **No centralized types**: Never create one `types.ts` file bundling all types together
- **No barrel type files**: Never create barrel files with multiple types. If creating separate type files, use ONE TYPE PER FILE
- **Component interfaces**: Always declare component props in an interface before the component

```typescript
// ✅ Good - types from API hooks and co-located interfaces
import { TaskData } from '@/hooks/api/tasks/use-get-tasks-api';

// Export for children to use
export interface TaskCardProps {
  task: TaskData;
  onUpdate: (id: string) => void;
}

export default function TaskCard({ task, onUpdate }: TaskCardProps) {
  // component implementation
}

// ❌ Avoid - centralized types file
// types/index.ts with all types bundled together

// ❌ Avoid - barrel type files with multiple types in utils folder
// hooks/api/[domain]/utils/domain-types.ts
export interface DomainApiParams { ... }
export interface AuthenticatedRequestContext { ... }
export interface UseDomainHookProps { ... }

// ✅ Good - domain types in dedicated types folder
// hooks/api/[domain]/types/domain-api-params.ts
export interface DomainApiParams { ... }

// ✅ Good - single-use types co-located in consuming file
// hooks/api/[domain]/utils/create-domain-hook.ts
interface DomainHookConfig { ... } // Only used by this file
export function createDomainHook<T>(config: DomainHookConfig) { ... }

// ✅ Good - cross-domain types at project root
// src/types/shared-api-types.ts
export interface ApiResponse<T> { ... } // Used across multiple domains
```

## Do's and Don'ts

### ✅ DO:

- **ALWAYS read and understand existing code structure before refactoring**
- **Check what files actually exist and their current exports before importing**
- **Verify current types and data flow between hooks and components**
- **Read target files first to understand current implementation**
- Wrap all API calls in custom hooks using React Query
- **Create one hook per file with default export**
- **Put fetch/mutate functions at the top of hook files**
- Use Tailwind classes exclusively for styling
- Use `onMouseDown` over `onClick` when possible
- Use `HoverTooltip` component instead of manual `TooltipProvider` setup for hover tooltips
- Use `usePopup` hook when working with PopoverProvider
- Prefer object literals over functions/switch statements for simple value mappings
- Follow kebab-case for folders, PascalCase for components
- Use Zod schemas for validation
- Let React Query handle error states automatically
- Keep existing hardcoded values (colors, sizes) as they are
- Use ALL_CAPS for constants with kebab-case file names
- Check existing regex in `/constants/regex/` before creating new ones
- Co-locate utilities next to usage, or move to `/lib/` if shared across domains, or to `[domain]/utils/` if domain-specific
- **Break up utilities that handle multiple concerns into focused single-purpose files**
- **Move factory functions to appropriate utils folder based on scope (domain-specific or cross-domain)**
- **ONE FUNCTION PER FILE** - Split utility files so each function is in its own file
- **Use standardized debug logging format**: `console.log('[domain.function]', { data })`
- Create skeletons following dashboard-card-skeleton pattern
- Extract components when they serve distinct purposes or handle separate concerns
- **DRY FIRST**: Create generic reusable components, then composition components
- Co-locate constants with the components that use them for better context and maintainability
- Use `applyMask` from `/lib/apply-mask.ts` for all number formatting
- Check existing mask types before creating custom number formatting
- Wrap async components with Suspense and appropriate fallbacks
- Use granular Suspense boundaries close to components that need them
- Source types from API hooks in `/hooks/api/` when possible
- Co-locate custom types in parent components and export for children
- Declare component props in interfaces before the component
- **Use ONE TYPE PER FILE if creating separate type files**
- **Co-locate single-use types in the file that uses them instead of separate files**
- **Use types/ folders for domain-specific types used by multiple files within that domain**
- **Use project root types/ for cross-domain shared types**
- **Remove unused imports and variables immediately after refactoring**
- **Fix all TypeScript and linting errors before completing**
- **Follow the 3-step mandatory QA process: tsc → lint → format**
- **🚨 CRITICAL: Check consuming components for lint errors after hook refactoring**
- **🚨 CRITICAL: Move factory functions to dedicated files in utils/ folder**
- **🚨 CRITICAL: Keep main utility files as re-export only, never implementation**
- **Create specific skeleton components for each chart/component**
- **Extract repeated card patterns into generic card components**
- **Extract repeated section patterns (lists, grids) into reusable components**
- **🚨 CRITICAL: Create complete inventory of ALL components before starting extraction**
- **🚨 CRITICAL: Track extraction progress using todo list for every identified component**
- **🚨 CRITICAL: Extract EVERY component identified in the inventory - no exceptions**
- **🚨 ABSOLUTELY CRITICAL: REPLACE original JSX with extracted component usage - extraction without replacement is INCOMPLETE AND FAILED**
- **🚨 ABSOLUTELY CRITICAL: After creating ANY component file, IMMEDIATELY replace the original JSX usage in the parent file**
- **🚨 ABSOLUTELY CRITICAL: EVERY extracted component MUST be imported and used - unused component files indicate failed extraction**
- **🚨 CRITICAL: Verify original file contains no remaining component logic after extraction**
- **🚨 CRITICAL: Original file should only have imports, logic, and component usage - NO inline JSX components**
- **🚨 THE #1 REFACTORING RULE: Extract ONE component → Replace IMMEDIATELY → Verify reduction → Then next component**
- **🚨 ABSOLUTELY CRITICAL: NEVER create a second component file until the first is imported and used in original file**
- **🚨 ABSOLUTELY CRITICAL: IMMEDIATELY after creating component file, add import and replace JSX in original file**
- **🚨 ABSOLUTELY CRITICAL: VERIFY line count DECREASES after EACH extraction before continuing to next component**
- **🚨 ABSOLUTELY CRITICAL: STOP IMMEDIATELY if original file doesn't shrink after extraction + replacement**
- **🚨 ABSOLUTELY CRITICAL: Steps must be: Extract → Import → Replace → Verify → Next (never skip replace step)**
- **🚨 ABSOLUTELY CRITICAL: ALWAYS run `npm run tsc && npm run lint` before marking any work complete**
- **🚨 ABSOLUTELY CRITICAL: ALWAYS fix ALL errors before claiming success or telling user work is done**
- **🚨 ABSOLUTELY CRITICAL: ALWAYS follow the mandatory QA process - no exceptions, no shortcuts**
- **🚨 ABSOLUTELY CRITICAL: VERIFY EXTRACTION + REPLACEMENT completion using line count and content checks**
- **🚨 ABSOLUTELY CRITICAL: NEVER claim extraction is "complete" while original monolithic JSX remains**
- **🚨 ABSOLUTELY CRITICAL: IMPORT and USE all extracted components in the original file**
- **🚨 ABSOLUTELY CRITICAL: Create comprehensive inventory of ALL components before starting extraction**
- **🚨 ABSOLUTELY CRITICAL: Validate post-extraction for missed components and visual fidelity**
- **🚨 ABSOLUTELY CRITICAL: Preserve EXACT calculations, chart series, and visual styling during extraction**
- **🚨 ABSOLUTELY CRITICAL: Count charts/cards/sections to ensure nothing is missed in extraction**
- **🚨 ABSOLUTELY CRITICAL: Never add new functionality or modify existing behavior during structural refactoring**

### ❌ DON'T:

- **Make changes without first reading and understanding current file structure**
- **Assume files exist or have certain exports without verifying**
- **Import from non-existent files or assume certain functions are available**
- **Change types without understanding what components currently expect**
- **Start refactoring without analyzing the current codebase state**
- **🚨 CRITICAL: NEVER modify data mappings, chart configurations, or business logic during component extraction**
- **🚨 CRITICAL: NEVER change what data fields are used (e.g., changing `on_hours_calls` to `total_calls`)**
- **🚨 CRITICAL: NEVER alter chart series, colors, or visual appearance during structural refactoring**
- **🚨 CRITICAL: NEVER modify calculations or formulas when extracting components**
- **🚨 CRITICAL: Start component extraction without creating complete inventory of ALL components/sections**
- **🚨 CRITICAL: Leave ANY components unextracted in the original file**
- **🚨 CRITICAL: Mark extraction as "complete" while original file still has component logic**
- **🚨 THE #1 REFACTORING KILLER: NEVER create multiple component files before replacing the first one in original file**
- **🚨 ABSOLUTELY CRITICAL: NEVER create component-1.tsx, component-2.tsx, component-3.tsx without immediately using each**
- **🚨 ABSOLUTELY CRITICAL: NEVER continue to next component if current component isn't imported and used**
- **🚨 ABSOLUTELY CRITICAL: NEVER skip the immediate replacement step after creating component file**
- **🚨 ABSOLUTELY CRITICAL: NEVER proceed if original file line count doesn't decrease after replacement**
- **🚨 ABSOLUTELY CRITICAL: NEVER mark extraction "complete" while original file has 1000+ lines (should be ~50 lines)**
- **🚨 ABSOLUTELY CRITICAL: NEVER mark work "complete" or tell user "finished" without running `npm run tsc && npm run lint` successfully**
- **🚨 ABSOLUTELY CRITICAL: NEVER skip the mandatory QA process - if compilation fails, the work FAILED**
- **🚨 ABSOLUTELY CRITICAL: NEVER claim success while TypeScript or linting errors exist**
- **🚨 ABSOLUTELY CRITICAL: NEVER create component files without IMMEDIATELY replacing the original JSX usage**
- **🚨 ABSOLUTELY CRITICAL: NEVER leave TooltipProvider wrappers in composition components - use HoverTooltip in individual components**
- **🚨 ABSOLUTELY CRITICAL: NEVER mark extraction as "complete" without verifying file size reduction and component replacement**
- Use `useEffect` + `fetch` for API calls
- **Put multiple hooks in one file**
- **Put fetch/mutate functions in separate files from their hooks**
- Use inline styles or CSS modules
- Manually handle common API errors
- Use complex permission logic
- Explain code changes (just provide updated code)
- Create new files unless absolutely necessary
- Use `onClick` when `onMouseDown` is suitable
- Use manual `TooltipProvider` setup when `HoverTooltip` component is available
- Manually manage popup state when PopoverProvider/usePopup is available
- Use functions or switch statements for simple value mappings (use object literals instead)
- Replace hardcoded values with design tokens
- Use default exports for constants
- Create new regex without checking existing ones first
- Create new utility functions without checking existing ones first
- Create new constant functions without checking existing ones first
- Put shared utilities in component-specific folders
- **Create main utility re-export files (import directly from utils/ instead)**
- **Keep utilities that handle multiple unrelated concerns in same file**
- **Put domain-specific utilities in `/lib/` when they're only used within one domain**
- **Put cross-domain utilities in domain-specific folders when they could be shared**
- **Repeat component patterns more than 2 times without creating generic components**
- **Put constants far from their usage instead of co-locating for context**
- **Use camelCase for constants (use ALL_CAPS instead)**
- **Create composition components without making generic reusable components first**
- **Put multiple utility functions in a single file (use ONE FUNCTION PER FILE)**
- **🚨 CRITICAL: Create consolidated utility files with multiple functions, types, and factory functions** (causes linting/import errors)
- **🚨 CRITICAL: Mix factory functions with other utilities in same file** (factory functions must be isolated)
- **🚨 CRITICAL: Import from consolidated utility files instead of individual utility files** (violates direct import rule)
- **Use verbose or unstructured debug logging instead of `[domain.function]` format**
- Use custom number formatting instead of `applyMask`
- Forget Suspense fallbacks for async components
- Wrap entire pages with Suspense unless necessary
- Create centralized `types.ts` files bundling all types
- Define component props inline without interface declaration
- **Create barrel type files with multiple types (use ONE TYPE PER FILE)**
- **Create separate type files for single-use types (co-locate in the consuming file instead)**
- **Put domain-specific types in utils/ folders (use dedicated types/ folder instead)**
- **Put single-use types in separate files (co-locate in the consuming file instead)**
- **Leave unused imports or variables in files**
- **Leave TypeScript errors or linting errors unresolved**
- **Skip any step of the mandatory QA process (tsc → lint → format)**
- **Use generic loading states instead of proper skeleton components**
- **Repeat card/section patterns without extracting to reusable components**
- **Leave old code/imports when extracting components (CRITICAL)**
- **Abandon refactoring mid-process leaving broken code**
- **Import React hooks but not use them in the final component**
- **Reference extracted state/functions that no longer exist**
- **🚨 CRITICAL: Leave factory functions in main utility files instead of isolating them**
- **🚨 CRITICAL: Create main utility re-export files instead of direct imports from utils/**
- **🚨 CRITICAL: Run format before both tsc and lint pass completely**
- **🚨 CRITICAL: Ignore linting errors in consuming components after hook refactoring**
- **🚨 CRITICAL: Focus only on refactored directory during QA instead of entire codebase**
- **🚨 CRITICAL: Leave TODO comments for core functionality during refactoring**
- **🚨 CRITICAL: Complete partial refactoring and leave working features unimplemented**
- **🚨 CRITICAL: Break existing functionality without full replacement ready**
- **🚨 CRITICAL: Start component extraction without scanning entire file for ALL components**
- **🚨 CRITICAL: Extract only some components while leaving others in original file**
- **🚨 CRITICAL: Mark component extraction as "complete" without extracting every component**
- **🚨 ABSOLUTELY CRITICAL: Extract components but leave original JSX code intact - THIS IS INCOMPLETE REFACTORING**
- **🚨 CRITICAL: Leave large monolithic files partially extracted with remaining component logic**
- **🚨 CRITICAL: Create extracted component files without replacing the original inline JSX usage**
- **🚨 CRITICAL: Create component files but never import or use them in the original file**
- **🚨 CRITICAL: Claim extraction is "complete" when original file line count barely changed**
- **🚨 CRITICAL: Skip the EXTRACTION VERIFICATION PROCESS (line count, imports, usage, content checks)**
- **🚨 CRITICAL: Miss hourly/time-based charts due to similar naming patterns**
- **🚨 CRITICAL: Add new calculations, totals, or summaries during extraction that didn't exist before**
- **🚨 CRITICAL: Remove chart series, lines, bars, or data points during extraction**
- **🚨 CRITICAL: Modify visual styling, colors, layouts, or spacing during structural refactoring**
- **🚨 CRITICAL: Skip post-extraction validation of visual fidelity and completeness**
- **🚨 CRITICAL: Claim "pixel-perfect" extraction without side-by-side visual comparison**

## Migration Preferences

- **Date libraries**: Prefer `date-fns` over `moment` (ongoing migration)
- **Testing**: Add tests when refactoring (currently limited testing exists)
- **Bundle size**: Prefer smaller dependencies when possible

## 🚨 MANDATORY PRE-REFACTOR ANALYSIS 🚨

**⚠️ CRITICAL: ALWAYS understand the current state before making ANY changes:**

### Step 0: Analyze Current Codebase State

**BEFORE touching any code:**

1. **Read existing files** that will be modified to understand current structure
2. **Check imports and dependencies** - don't assume files exist or have certain exports
3. **Verify current types and interfaces** being used by components
4. **List all files** in the target directory to see what actually exists
5. **Understand the data flow** - what do hooks currently return vs what components expect

```bash
# Always start by understanding what exists
ls -la src/hooks/api/[domain]/
# Read the files you plan to change
# Check current imports and exports
```

**❌ NEVER assume:**

- Files exist that you haven't verified
- Imports are available from files you haven't checked
- Current code structure matches your expectations
- Types are consistent across files without verification

**✅ ALWAYS verify:**

- Current file contents before modifying
- Existing import/export structure
- Current type definitions and what components expect
- What utility files currently exist and their exports

## 🚨 MANDATORY REFACTORING COMPLETENESS 🚨

**⚠️ CRITICAL: NEVER leave partial or incomplete work during refactoring:**

### Complete Sequential Refactoring Rule

**ALL refactoring MUST be 100% complete and functional. NO exceptions.**

### 🚨 CRITICAL: PRESERVE ORIGINAL FUNCTIONALITY 🚨

**⚠️ ABSOLUTELY CRITICAL: When refactoring/extracting components, NEVER change the original functionality, logic, or visual appearance:**

**❌ NEVER do during component extraction:**

```typescript
// Original working code
const volumeChartConfig = {
  on_hours_calls: { label: 'On Hours', color: 'hsl(var(--chart-1))' },
  after_hours_calls: { label: 'After Hours', color: 'hsl(var(--chart-2))' },
};

// ❌ BAD: Changing data mappings during extraction
const VOLUME_CHART_CONFIG = {
  total_calls: { label: 'Total Calls', color: 'hsl(var(--chart-1))' },
  handled_calls: { label: 'Handled Calls', color: 'hsl(var(--chart-2))' },
};
```

**✅ ALWAYS preserve exact functionality:**

```typescript
// ✅ GOOD: Exact same data mappings and logic
const VOLUME_CHART_CONFIG = {
  on_hours_calls: { label: 'On Hours', color: 'hsl(var(--chart-1))' },
  after_hours_calls: { label: 'After Hours', color: 'hsl(var(--chart-2))' },
};
```

## 🚨 CRITICAL: VISUAL & FUNCTIONAL FIDELITY REQUIREMENTS 🚨

**⚠️ ABSOLUTELY CRITICAL: Extracted components must be PIXEL-PERFECT and FUNCTIONALLY IDENTICAL to original:**

**❌ NEVER ADD during extraction:**

- New totals or summary calculations that didn't exist before
- Additional chart series or data points
- New visual elements (cards, sections, headers)
- Modified styling or layout changes
- Different chart types or configurations
- Extra state management or interaction logic

**❌ NEVER REMOVE during extraction:**

- Existing chart series or data visualizations
- Summary cards or metric displays
- Interactive features (toggles, filters, hover states)
- Original calculations or data processing
- Existing visual styling or layout structure

**❌ NEVER MODIFY during extraction:**

- Chart axis labels, colors, or series configurations
- Calculation formulas or data aggregation logic
- Card layouts, styling, or content structure
- Component state management patterns
- Data field names or property mappings
- Visual hierarchy or responsive behavior

**🔥 MANDATORY PRESERVATION CHECKLIST:**

- [ ] **EXACT same data fields/mappings** (e.g., `on_hours_calls` not `total_calls`)
- [ ] **EXACT same chart configurations** (colors, labels, series, axes)
- [ ] **EXACT same calculations and formulas** (no new totals/summaries added)
- [ ] **EXACT same visual appearance and behavior** (pixel-perfect match)
- [ ] **ALL original chart series and data points preserved**
- [ ] **NO changes to business logic during structural refactoring**
- [ ] **ALL interactive features preserved** (toggles, filters, hover states)
- [ ] **SAME number of visual elements** (charts, cards, sections)
- [ ] **IDENTICAL styling and layout** (no visual improvements during extraction)
- [ ] **SAME responsive behavior** (breakpoints, grid layouts unchanged)

**🚨 VISUAL VERIFICATION PROCESS:**

Before claiming extraction is complete:

1. **Side-by-side comparison**: Original vs extracted components must look IDENTICAL
2. **Count verification**: Same number of charts, cards, sections, and interactive elements
3. **Data verification**: All series, metrics, and calculations produce same results
4. **Interaction verification**: All toggles, filters, and hover states work identically
5. **Responsive verification**: All breakpoints and layouts behave the same

**Rule**: Component extraction is ONLY about structure. NEVER modify data mappings, calculations, chart configurations, visual styling, or add/remove functionality. The extracted components must produce BYTE-FOR-BYTE IDENTICAL output to the original.

### 🔍 MANDATORY COMPONENT EXTRACTION INVENTORY

**⚠️ CRITICAL: Before starting any component extraction from large files, ALWAYS:**

1. **📋 Create Complete Component Inventory**: List ALL components/sections that need extraction
2. **📊 Track Progress Systematically**: Use todo list to track each component's extraction status
3. **✅ Verify Nothing is Left Behind**: Cross-reference original file to ensure all sections are extracted
4. **🎯 Extract ALL Components**: Don't stop until every identified component is extracted

## 🚨 CRITICAL: COMPREHENSIVE INVENTORY CREATION PROCESS 🚨

**⚠️ MANDATORY STEPS for creating complete inventory:**

### **Step 1: SYSTEMATIC FILE SCANNING**

**Scan ENTIRE original file for these component types:**

1. **Chart Components**: Any `<ChartContainer>`, `<AreaChart>`, `<LineChart>`, `<BarChart>`, `<ComposedChart>`, etc.
2. **Card Components**: Any `<Card>` with `<CardHeader>` and `<CardContent>` structures
3. **Summary Cards**: Repetitive card patterns displaying metrics/KPIs
4. **Section Wrappers**: Large `<div>` containers with multiple sub-components
5. **List/Grid Components**: Repetitive item displays or data grids
6. **Interactive Elements**: Components with `useState`, `useEffect`, toggles, filters
7. **Data Display Components**: Tables, lists, metric displays, progress indicators

### **Step 2: INVENTORY DOCUMENTATION**

**For EACH identified component, document:**

- **Exact location** (line numbers in original file)
- **Component type** (chart, card, section, list, etc.)
- **Dependencies** (props, state, calculations needed)
- **Visual elements count** (how many cards, series, buttons, etc.)
- **Interactive features** (toggles, hover states, click handlers)

### **Step 3: DOUBLE-CHECK FOR MISSED COMPONENTS**

**Common components that get MISSED:**

- **Hourly/Time-based charts** (often have similar names)
- **Call volume charts with toggle controls** (ComposedChart with interactive buttons)
- **Secondary chart series** (additional lines/bars in same chart)
- **Interactive toggles** (show/hide functionality)
- **Summary sections** (calculation displays)
- **Responsive grid layouts** (card arrangements)
- **Composition wrappers** (components that group other components)
- **Charts with side metrics** (chart + summary stats in same Card)
- **Multi-axis charts** (ComposedChart with left/right Y-axes)
- **Charts with complex toggle state** (multiple useState for visibility)

**🚨 SPECIFIC PATTERNS THAT GET MISSED:**

1. **ComposedChart with Toggle Buttons + Side Metrics Pattern:**

   ```typescript
   // ❌ COMMONLY MISSED: Large Card with ComposedChart + toggles + side summary
   <Card>
     <CardHeader>
       <CardTitle>Chart Title</CardTitle>
       <div className='flex flex-wrap gap-2 pt-4'>
         {/* Toggle buttons */}
         <Button onClick={() => toggle...}>...</Button>
       </div>
     </CardHeader>
     <CardContent>
       <div className='flex items-center gap-6'>
         <div className='flex-1'>
           <ChartContainer>
             <ComposedChart>...</ComposedChart>
           </ChartContainer>
         </div>
         <div className='w-48 space-y-8'>
           {/* Side metrics */}
         </div>
       </div>
     </CardContent>
   </Card>
   ```

2. **Multi-Section Analysis Pattern:**
   ```typescript
   // ❌ COMMONLY MISSED: Card with multiple sub-sections and data lists
   <Card data-testid='analysis-section'>
     <CardHeader><CardTitle>Analysis Title</CardTitle></CardHeader>
     <CardContent>
       <div className='grid grid-cols-1 gap-6 md:grid-cols-3'>
         {/* Three analysis columns that should be extracted */}
       </div>
     </CardContent>
   </Card>
   ```

**🔥 INVENTORY VERIFICATION QUESTIONS:**

Before starting extraction, answer these:

- [ ] **Did I find EVERY `<Card>` structure?** (Count them manually)
- [ ] **Did I find EVERY chart component?** (Search for all chart types: `<ChartContainer>`, `<AreaChart>`, `<LineChart>`, `<BarChart>`, `<ComposedChart>`)
- [ ] **Did I identify ALL interactive features?** (toggles, filters, hover states)
- [ ] **Did I account for ALL visual sections?** (headers, footers, grids, lists)
- [ ] **Did I check for composition patterns?** (components that wrap other components)
- [ ] **Did I verify ALL calculations and data processing?** (summary stats, aggregations)

**🚨 MANDATORY CHART-SPECIFIC SEARCHES:**

Run these EXACT searches to find ALL chart components:

```bash
# Find ALL chart containers (MUST be 0 after extraction)
grep -n "ChartContainer" original-file.tsx

# Find ALL chart types (MUST be 0 after extraction)
grep -n "AreaChart\|LineChart\|BarChart\|ComposedChart" original-file.tsx

# Count ALL Card structures (should be minimal after extraction)
grep -c "<Card" original-file.tsx

# Find ALL interactive toggle sections
grep -n "Toggle\|Button.*onClick\|visible.*Metrics" original-file.tsx
```

**❌ If ANY searches return results after claiming "extraction complete" → EXTRACTION FAILED**

**Example Inventory Process:**

```typescript
// Step 1: Scan entire file and identify ALL distinct components
// - Found 8 summary cards (extract to composition component)
// - Found 5 chart components (extract each individually)
// - Found 2 section wrappers (extract with sub-components)
// - Found 3 interactive toggle groups (preserve in extracted components)
// Total: 13 components identified

// Step 2: Create comprehensive todo list with EVERY component
// Step 3: Extract components one by one, marking each as completed
// Step 4: Verify original file only contains imports/exports, no components left

// ❌ BAD - Partial extraction leaving 6 of 13 components behind
// ✅ GOOD - Complete extraction of all 13 identified components
```

**🚨 COMPONENT EXTRACTION CHECKLIST:**

Before declaring component extraction "complete":

- [ ] **Identified ALL components/sections in original file**
- [ ] **Created todo item for EACH component to be extracted**
- [ ] **Extracted EVERY component from the inventory**
- [ ] **🚨 CRITICAL: REPLACED original code with imports and usage of extracted components**
- [ ] **🚨 CRITICAL: Original file contains NO JSX component definitions - only imports and component usage**
- [ ] **All extracted components have proper types/props/imports**
- [ ] **All consuming components updated to use new extractions**
- [ ] **No functionality lost in the extraction process**

**🔥 MANDATORY REPLACEMENT VERIFICATION:**

After extracting each component, you MUST:

1. **Import the extracted component** at the top of the original file
2. **Replace the original JSX with the new component** `<ExtractedComponent {...props} />`
3. **Remove all original component JSX code** - no inline implementations should remain
4. **Verify the original file focuses on composition** - only imports, data orchestration, and component coordination

**❌ EXTRACTION WITHOUT REPLACEMENT IS INCOMPLETE:**

```typescript
// ❌ BAD - Extracted component but left original code intact
// Original file still has:
<Card>
  <CardHeader>...</CardHeader>  // This should be REMOVED after extraction
  <CardContent>...</CardContent>
</Card>

// ✅ GOOD - Replaced with extracted component
import ExtractedCard from './extracted-card/extracted-card';
<ExtractedCard title="..." value={...} />
```

## 🚨 MANDATORY POST-EXTRACTION VALIDATION 🚨

**⚠️ CRITICAL: After claiming "extraction complete", IMMEDIATELY validate these:**

### **🔍 COMPLETENESS VALIDATION**

**Check for MISSED components:**

```bash
# Count remaining inline JSX structures that should have been extracted
grep -c "<Card" original-file.tsx        # Should be 0-2 (only usage, not definitions)
grep -c "<ChartContainer" original-file.tsx  # Should be 0 (all charts extracted)
grep -c "useState\\|useEffect" original-file.tsx  # Check for missed interactive components
```

**❌ If any of these show high counts → Components were MISSED in inventory**

### **🎯 VISUAL FIDELITY VALIDATION**

**Before claiming success, verify:**

1. **SAME number of visual elements**: Count charts, cards, sections in original vs final result
2. **SAME calculations and data processing**: No new totals or summaries added
3. **SAME chart series and configurations**: All lines, bars, areas preserved exactly
4. **SAME interactive features**: All toggles, filters, hover states working identically
5. **SAME styling and layout**: Pixel-perfect match to original appearance

### **⚠️ CRITICAL VALIDATION QUESTIONS:**

Before marking extraction complete:

- [ ] **Are there the SAME number of charts as before?** (Count them visually)
- [ ] **Do all charts have the SAME series/data as before?** (No missing lines/bars)
- [ ] **Are calculations IDENTICAL?** (No new totals or different formulas)
- [ ] **Is the visual layout IDENTICAL?** (Same cards, sections, spacing)
- [ ] **Do interactive features work the SAME?** (Toggles, filters, hover states)
- [ ] **Are ALL original components accounted for?** (None missed in extraction)

### **🚨 VALIDATION FAILURE RECOVERY**

**If validation reveals missing/incorrect components:**

1. **STOP IMMEDIATELY** - Do not proceed to QA
2. **Identify the missing/incorrect component**
3. **Extract the missing component OR fix the incorrect extraction**
4. **REPEAT full validation process**
5. **Only proceed to QA after ALL validation passes**

**Common validation failures:**

- **Missing hourly/time-based charts** (similar names cause confusion)
- **Modified calculations** (added totals that didn't exist)
- **Missing chart series** (lines/bars removed during extraction)
- **Changed visual styling** (different colors, layouts, spacing)
- **Missing interactive features** (toggles, filters not preserved)

**💡 If you cannot extract ALL components in one session:**

1. **DON'T START** - Wait until you can complete the entire extraction
2. **Break into smaller chunks** - Extract related components together (e.g., all chart components)
3. **Each chunk must be 100% complete** - Don't leave any components partially extracted

**❌ NEVER do:**

- Leave TODO comments for missing functionality during refactoring
- Create new architecture without implementing ALL existing features
- Break working functionality and leave it broken "to be completed later"
- Refactor only part of a system and leave the rest incomplete
- Remove existing working code before replacement code is fully implemented
- Leave placeholder comments like "TODO: Add remaining components"
- **🚨 CRITICAL: Consolidate utilities into one file and break existing imports** (causes immediate linting errors)
- **🚨 CRITICAL: Mix different refactoring patterns** (some hooks using factory, others manual implementation)

**✅ ALWAYS do:**

- Complete ALL functionality in the refactored version before considering it done
- Ensure feature parity between old and new implementations
- Implement ALL components/features that existed in the original code
- Test that ALL existing functionality works in the refactored version
- If you can't complete everything in one session, DON'T START the refactoring
- Keep the original working code until the replacement is 100% complete and tested

**📋 Refactoring Completion Checklist:**

- [ ] **All original features implemented in refactored version**
- [ ] **No TODO comments left for core functionality**
- [ ] **All existing test cases pass (if they existed)**
- [ ] **No functionality regression compared to original**
- [ ] **All edge cases handled that were handled before**
- [ ] **Performance is equivalent or better than original**

**🚨 If you cannot complete 100% of the refactoring:**

1. **DON'T START** - partial refactoring is worse than no refactoring
2. **Break the work into smaller, completable chunks**
3. **Each chunk must be fully functional and tested**
4. **Complete one chunk entirely before starting the next**

**💡 Rule of thumb:** If the refactored code has any TODO comments for core functionality that existed in the original, the refactoring is INCOMPLETE and must be finished or reverted.

**🔥 Component Extraction Rule of thumb:** If the original file still handles multiple responsibilities after "extraction", the refactoring is INCOMPLETE and must be finished.

## 🚨 THE #1 REFACTORING RULE: ONE-BY-ONE EXTRACTION + IMMEDIATE REPLACEMENT 🚨

**⚠️ ABSOLUTELY CRITICAL: The #1 cause of failed refactoring is creating component files but leaving original JSX intact. This is the MOST IMPORTANT rule in this entire document.**

### 🔥 MANDATORY SEQUENCE - NO EXCEPTIONS - NO BATCH OPERATIONS:

**🛑 NEVER create multiple component files without replacing each one immediately. Always follow this EXACT sequence:**

**For EVERY SINGLE component extraction:**

1. **🎯 Extract ONE component to separate file** ✅
2. **⚡ IMMEDIATELY import the component** in the original file ✅
3. **⚡ IMMEDIATELY replace the original JSX** with component usage ✅
4. **⚡ IMMEDIATELY delete the original inline JSX** ✅
5. **📏 IMMEDIATELY verify separation achieved** ✅
6. **🔄 ONLY THEN move to next component** ✅

**🚨 CRITICAL: Steps 2-5 must happen IMMEDIATELY after step 1. Do NOT create a second component until the first is fully replaced.**

**❌ WRONG APPROACH - Batch Extraction Without Replacement:**

```typescript
// ❌ FAILURE PATTERN: Extract multiple components but never replace original JSX

// Step 1: Create component files ✅
// extracted-card-1/extracted-card-1.tsx ✅
// extracted-chart-1/extracted-chart-1.tsx ✅
// extracted-section-1/extracted-section-1.tsx ✅

// Step 2: ❌ BAD - Original file UNCHANGED
// original-file.tsx (STILL handling multiple responsibilities - mixed concerns)
export default function OriginalFile() {
  return (
    <div>
      {/* ❌ ALL of this should be EXTRACTED based on logical concerns */}
      <Card className='relative'>
        <CardHeader><CardTitle>Card 1</CardTitle></CardHeader>
        <CardContent>...</CardContent>
      </Card>

      <ChartContainer>
        <AreaChart>...</AreaChart>
      </ChartContainer>

      <Card>
        <CardHeader><CardTitle>Section 1</CardTitle></CardHeader>
        <CardContent>...</CardContent>
      </Card>

      {/* Multiple different responsibilities mixed together... */}
    </div>
  );
}
```

**✅ CORRECT APPROACH - Immediate Extraction + Replacement:**

```typescript
// ✅ MANDATORY SEQUENCE: Extract ONE, Replace ONE, Repeat

// Step 1A: Extract first component ✅
// extracted-card-1/extracted-card-1.tsx
export default function ExtractedCard1({ title, value }) { ... }

// Step 1B: IMMEDIATELY replace in original ✅
// original-file.tsx (Reduced by ~50 lines)
import ExtractedCard1 from './extracted-card-1/extracted-card-1';

export default function OriginalFile() {
  return (
    <div>
      {/* ✅ Original Card JSX DELETED and replaced */}
      <ExtractedCard1 title="Card 1" value={value1} />

      {/* Next component to extract: */}
      <ChartContainer>
        <AreaChart>...</AreaChart>
      </ChartContainer>

      {/* Remaining components... */}
    </div>
  );
}

// Step 2A: Extract second component ✅
// extracted-chart-1/extracted-chart-1.tsx
export default function ExtractedChart1({ data }) { ... }

// Step 2B: IMMEDIATELY replace in original ✅
// original-file.tsx (Reduced by another ~100 lines)
import ExtractedCard1 from './extracted-card-1/extracted-card-1';
import ExtractedChart1 from './extracted-chart-1/extracted-chart-1';

export default function OriginalFile() {
  return (
    <div>
      <ExtractedCard1 title="Card 1" value={value1} />

      {/* ✅ Original Chart JSX DELETED and replaced */}
      <ExtractedChart1 data={chartData} />

      {/* Remaining components... */}
    </div>
  );
}

// Continue until ALL components extracted and replaced...
```

### 🚨 MANDATORY VERIFICATION AFTER EACH EXTRACTION:

**After extracting EACH component, run this check:**

```bash
# Verify separation of concerns achieved after each extraction
grep -c "useState\|useEffect\|const.*=" original-file.tsx  # Logic extraction
grep -c "<Card\|<Chart\|<div.*className" original-file.tsx  # Component extraction

# After each extraction, complexity should decrease:
# - Fewer state variables and effects
# - Fewer inline JSX structures
# - More focused, single-purpose code
```

**🛑 IF COMPONENT STILL HANDLES MULTIPLE CONCERNS → EXTRACTION INCOMPLETE → CONTINUE SEPARATING**

### 🔥 PRACTICAL EXTRACTION CHECKLIST - USE FOR EVERY COMPONENT:

**Before starting extraction, print this checklist and follow for EACH component:**

```
COMPONENT EXTRACTION CHECKLIST (Print and use for each component):

Pre-Extraction:
[ ] Identified specific component to extract (lines X-Y in original file)
[ ] Recorded current line count: wc -l original-file.tsx = _____ lines

Extraction Step:
[ ] Created component file: [component-name]/[component-name].tsx
[ ] Moved JSX and logic to component file
[ ] Defined proper props interface
[ ] Tested component compiles: npm run tsc (on component file)

IMMEDIATE Replacement Step (DO NOT SKIP):
[ ] Added import to original file: import ComponentName from './path'
[ ] Replaced original JSX with <ComponentName {...props} />
[ ] DELETED original inline JSX completely
[ ] Verified replacement works

Mandatory Verification:
[ ] Line count check: wc -l original-file.tsx = _____ lines (MUST be smaller)
[ ] Import check: grep "import.*ComponentName" original-file.tsx (MUST exist)
[ ] Usage check: grep "<ComponentName" original-file.tsx (MUST exist)
[ ] No remaining JSX: grep -c "<Card\|<Chart" original-file.tsx (should decrease)

Quality Check:
[ ] npm run tsc (MUST pass)
[ ] npm run lint (MUST pass)
[ ] Component actually renders correctly

ONLY proceed to next component if ALL boxes checked ✅
```

**🚨 USE THIS CHECKLIST FOR EVERY SINGLE COMPONENT - NO EXCEPTIONS**

## 🚨 CRITICAL: COMMON REFACTORING FAILURE PATTERNS 🚨

**⚠️ These are the MOST COMMON failures that cause incomplete refactoring. Check for these patterns:**

### **FAILURE PATTERN #1: Batch Extraction Without Replacement (THE #1 REFACTORING KILLER)**

**🚨 This is the MOST COMMON failure pattern that causes incomplete refactoring:**

**❌ CATASTROPHIC FAILURE - Creating multiple component files but NEVER replacing original JSX:**

```typescript
// ❌ FAILURE PATTERN: Create ALL component files first, then never replace usage

// Step 1: ✅ Create component files (LOOKS like progress)
// call-volume-chart/call-volume-chart.tsx ✅
// frequent-callers-section/frequent-callers-section.tsx ✅
// peak-times-section/peak-times-section.tsx ✅
// transfer-reasons-chart/transfer-reasons-chart.tsx ✅
// calling-reasons-chart/calling-reasons-chart.tsx ✅

// Step 2: ❌ CRITICAL FAILURE - Original file COMPLETELY UNCHANGED
// original-file.tsx (STILL 1546+ lines with ALL original components)
export default function OriginalFile() {
  return (
    <div>
      {/* ❌ DISASTER: ALL this JSX should be GONE after extraction */}

      {/* Call Volume Chart - 227 lines of JSX that should be <CallVolumeChart /> */}
      <Card>
        <CardHeader><CardTitle>Call Volume</CardTitle></CardHeader>
        <CardContent>
          <ChartContainer><ComposedChart>...</ComposedChart></ChartContainer>
          <div className='w-48 space-y-8'>...</div>
        </CardContent>
      </Card>

      {/* Frequent Callers Section - 110 lines that should be <FrequentCallersSection /> */}
      <Card><CardHeader><CardTitle>Frequent Callers</CardTitle></CardHeader>...</Card>

      {/* Peak Times Section - 163 lines that should be <PeakTimesSection /> */}
      <Card><CardHeader><CardTitle>Peak Times</CardTitle></CardHeader>...</Card>

      {/* Transfer Reasons Chart - 370 lines that should be <TransferReasonsChart /> */}
      <Card><CardHeader><CardTitle>Transfer Reasons</CardTitle></CardHeader>...</Card>

      {/* Calling Reasons Chart - 374 lines that should be <CallingReasonsChart /> */}
      <Card><CardHeader><CardTitle>Caller Intent</CardTitle></CardHeader>...</Card>

      {/* Result: 1244+ lines of JSX that should be 5 component tags */}
    </div>
  );
}
```

**✅ CORRECT - ONE-BY-ONE Extraction + Immediate Replacement:**

```typescript
// ✅ SUCCESS PATTERN: Extract ONE component, Replace IMMEDIATELY, Then next

// Iteration 1A: Extract first component ✅
// call-volume-chart/call-volume-chart.tsx
export default function CallVolumeChart({ data, config }) { ... }

// Iteration 1B: IMMEDIATELY replace ✅
// original-file.tsx (Reduced from 1546 to 1319 lines)
import CallVolumeChart from './call-volume-chart/call-volume-chart';

export default function OriginalFile() {
  return (
    <div>
      {/* ✅ 227 lines of JSX replaced with one component */}
      <CallVolumeChart data={formattedData} config={rateChartConfig} />

      {/* Next target for extraction: */}
      <Card><CardHeader><CardTitle>Frequent Callers</CardTitle></CardHeader>...</Card>

      {/* Remaining components to extract... */}
    </div>
  );
}

// Iteration 2A: Extract second component ✅
// frequent-callers-section/frequent-callers-section.tsx
export default function FrequentCallersSection({ data }) { ... }

// Iteration 2B: IMMEDIATELY replace ✅
// original-file.tsx (Reduced from 1319 to 1209 lines)
import CallVolumeChart from './call-volume-chart/call-volume-chart';
import FrequentCallersSection from './frequent-callers-section/frequent-callers-section';

export default function OriginalFile() {
  return (
    <div>
      <CallVolumeChart data={formattedData} config={rateChartConfig} />

      {/* ✅ 110 lines of JSX replaced with one component */}
      <FrequentCallersSection
        frequentCallersData={frequentCallersData}
        commonServicesData={commonServicesData}
        isFrequentCallersLoading={isFrequentCallersLoading}
        isCommonServicesLoading={isCommonServicesLoading}
        totalCalls={totalCalls}
      />

      {/* Continue until original file is ~50 lines... */}
    </div>
  );
}
```

**🚨 MANDATORY FAILURE DETECTION:**

```bash
# After claiming "extraction complete", run this check:
grep -c "useState\|useEffect" original-file.tsx  # Should be minimal
grep -c "<Card\|<Chart" original-file.tsx        # Should be minimal
grep -c "^import.*from.*\./" original-file.tsx   # Should have component imports

# ❌ FAILURE: Still contains multiple responsibilities → Components created but NOT replaced
# ✅ SUCCESS: Focuses on composition and coordination → Extraction + Replacement complete
```

### **FAILURE PATTERN #2: TooltipProvider in Composition Components (ANTI-PATTERN)**

**❌ WRONG - Adding TooltipProvider wrapper in composition:**

```typescript
// ❌ FAILURE: Adding provider wrapper instead of using HoverTooltip in individual components
export default function SummaryCards() {
  return (
    <TooltipProvider>  {/* ❌ Remove this - use HoverTooltip in each card */}
      <div>
        <Card1 /> {/* Should handle its own tooltip with HoverTooltip */}
        <Card2 />
      </div>
    </TooltipProvider>
  );
}
```

**✅ CORRECT - HoverTooltip in individual components:**

```typescript
// ✅ Individual card handles its own tooltip
export default function Card1({ tooltip }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Title</CardTitle>
        <HoverTooltip content={tooltip}>
          <Info className='h-4 w-4' />
        </HoverTooltip>
      </CardHeader>
    </Card>
  );
}

// ✅ Composition component with no provider wrapper
export default function SummaryCards() {
  return (
    <div>
      <Card1 tooltip="Tooltip 1" />
      <Card2 tooltip="Tooltip 2" />
    </div>
  );
}
```

**🔥 MANDATORY FAILURE DETECTION:**

Before claiming ANY extraction is "complete":

1. **File Size Check**: `wc -l original-file.tsx` - should be DRAMATICALLY smaller
2. **Import Check**: `grep "import.*from.*\./.*component" original-file.tsx` - MUST have imports
3. **Usage Check**: `grep "<ExtractedComponent" original-file.tsx` - MUST have component usage
4. **JSX Check**: `grep -c "<Card\\|<div className.*grid" original-file.tsx` - should be minimal
5. **TooltipProvider Check**: `grep "TooltipProvider" composition-components.tsx` - should be ZERO

**❌ IF ANY CHECK FAILS → EXTRACTION IS INCOMPLETE**

## 🚨 CRITICAL: EXTRACTION VERIFICATION PROCESS 🚨

**⚠️ MANDATORY CHECKS AFTER EVERY COMPONENT EXTRACTION:**

### **Step 1: DELETION VERIFICATION**

```bash
# Before extraction: Count lines in original file
wc -l original-file.tsx  # Example: 2475 lines

# After "extraction": Count lines again
wc -l original-file.tsx  # Should be SIGNIFICANTLY LESS (e.g., 150 lines)
```

**🚨 IF LINE COUNT IS STILL HIGH → EXTRACTION FAILED**

### **Step 2: IMPORT VERIFICATION**

```typescript
// ✅ REQUIRED: Original file MUST import extracted components
import ExtractedComponent1 from './extracted-component-1/extracted-component-1';
import ExtractedComponent2 from './extracted-component-2/extracted-component-2';
```

**🚨 IF NO IMPORTS → EXTRACTION FAILED**

### **Step 3: USAGE VERIFICATION**

```typescript
// ✅ REQUIRED: Original file MUST use extracted components
return (
  <div>
    <ExtractedComponent1 {...props1} />
    <ExtractedComponent2 {...props2} />
  </div>
);
```

**🚨 IF ORIGINAL JSX STILL EXISTS → EXTRACTION FAILED**

### **Step 4: CONTENT VERIFICATION**

**❌ FAILED EXTRACTION SIGNS:**

- Original file still contains `<Card>`, `<CardHeader>`, `<CardContent>` JSX
- Original file still contains `<ChartContainer>`, chart components
- Original file still contains repetitive component logic
- File size reduction is minimal (< 50%)

**✅ SUCCESSFUL EXTRACTION SIGNS:**

- Original file has clean component usage only
- Original file is dramatically smaller
- All repetitive JSX is gone
- Components are imported and used

## 🔥 EXTRACTION FAILURE RECOVERY PROCESS

**If you realize extraction is incomplete:**

1. **STOP IMMEDIATELY** - Do not continue with other tasks
2. **DELETE unused component files** if they're not being used
3. **COMPLETE the replacement** by removing original JSX and adding component usage
4. **RUN mandatory QA** (tsc → lint) to verify everything works

**🚨 NEVER claim extraction is "complete" while original JSX remains!**

## 🚨 MANDATORY POST-EXTRACTION AUDIT PROCESS 🚨

**⚠️ CRITICAL: After claiming extraction is "complete", IMMEDIATELY run this audit:**

### **STEP 1: LOGICAL SEPARATION AUDIT**

```bash
# Run ALL these commands and document results:

echo "=== SEPARATION OF CONCERNS AUDIT ==="
echo "Data fetching logic:"
grep -n "useState\|useEffect\|use.*Api" original-file.tsx

echo "Business logic functions:"
grep -n "const calculate\|const format\|const transform" original-file.tsx

echo "Remaining Chart Components:"
grep -n "ChartContainer\|AreaChart\|LineChart\|BarChart\|ComposedChart" original-file.tsx

echo "Remaining Card Structures:"
grep -n "<Card" original-file.tsx

echo "Remaining Interactive Elements:"
grep -n "Button.*onClick\|toggle.*Metric\|visible.*Metrics" original-file.tsx

echo "Component Imports Added:"
grep "import.*from.*\./" original-file.tsx | wc -l

echo "Single Responsibility Check:"
echo "File should primarily contain component composition and data orchestration"
```

### **STEP 2: SEPARATION COMPLETENESS SCORING**

**🚨 AUTOMATIC FAILURE CONDITIONS:**

- **Mixed Data & UI Logic** → IMMEDIATE FAILURE (concerns not separated)
- **Complex Business Logic Inline** → IMMEDIATE FAILURE (logic not extracted)
- **Multiple UI Patterns Repeated** → IMMEDIATE FAILURE (patterns not abstracted)
- **Interactive State Mixed with Display** → IMMEDIATE FAILURE (state not isolated)
- **Component Imports < 3** → IMMEDIATE FAILURE (minimal separation achieved)

**✅ SUCCESS CRITERIA:**

- **Single Purpose Focus** (file has clear, single responsibility)
- **Clean Component Composition** (mainly imports and JSX composition)
- **Minimal Inline Logic** (calculations and transformations extracted)
- **Clear Data Flow** (data fetching separated from presentation)
- **Component Imports ≥ 5** (meaningful separation achieved)

### **STEP 3: MANDATORY FAILURE RECOVERY**

**🚨 If ANY failure condition is met, IMMEDIATELY:**

1. **ACKNOWLEDGE THE FAILURE** - Do not proceed to QA or claim completion
2. **IDENTIFY MISSED COMPONENTS** using the grep results above
3. **EXTRACT THE MISSED COMPONENTS** one by one following the extraction sequence
4. **RE-RUN THE AUDIT** until all success criteria are met
5. **ONLY THEN** proceed to QA process

**Common Missed Component Recovery Examples:**

```bash
# Example failure: "Remaining Chart Components: line 285: <ChartContainer"
# → Extract "Call Volume Chart" component from lines around 285

# Example failure: "Remaining Interactive Elements: line 342: Button onClick"
# → Extract component with toggle functionality

# Example failure: "File Size: 1547 lines"
# → Major sections still unextracted, continue extraction process
```

**🚨 EXTRACTION IS NOT COMPLETE UNTIL:**

- **Audit shows 0 failures**
- **All success criteria met**
- **Manual visual inspection confirms only imports and component usage remain**

**🔥 THE KEY DIFFERENCE:**

- **Extraction only** = Created new files but left 2000+ line monolith intact
- **Extraction + Replacement** = Created new files AND replaced original with clean component usage

**💡 REFACTORING SUCCESS MEASURE:**

- **Before**: Monolithic file handling multiple responsibilities (data, logic, UI, interactions)
- **After**: Coordinating file focused on composition + multiple single-purpose component files

## 🔥 PRE-QA EXTRACTION COMPLETION VERIFICATION 🔥

**⚠️ BEFORE RUNNING QA: VERIFY YOUR EXTRACTION IS ACTUALLY COMPLETE**

### **MANDATORY EXTRACTION CHECKLIST:**

**🚨 Run this EXACT verification process after claiming "extraction complete":**

```bash
# 1. Check separation of concerns achieved
grep -c "useState\|useEffect" original-file.tsx
# Should be minimal - state management extracted

# 2. Check for remaining inline JSX (should be minimal)
grep -c "<Card" original-file.tsx
# Should be minimal - display logic extracted

# 3. Check for extracted component imports (MUST exist)
grep "import.*from.*\./.*component" original-file.tsx
# If no imports → EXTRACTION FAILED

# 4. Check for extracted component usage (MUST exist)
grep "<ExtractedComponent" original-file.tsx
# If no usage → EXTRACTION FAILED

# 🚨 CRITICAL: RESPONSIBILITY-SPECIFIC VERIFICATION
# 5. Check for ANY remaining chart containers (should be 0 or minimal)
grep -c "ChartContainer" original-file.tsx
# If > 2 → CHART RESPONSIBILITIES NOT EXTRACTED

# 6. Check for ANY remaining chart types (should be 0 or minimal)
grep -c "AreaChart\|LineChart\|BarChart\|ComposedChart" original-file.tsx
# If > 2 → CHART COMPONENTS NOT PROPERLY SEPARATED

# 7. Check for ANY remaining toggle/interactive logic (should be minimal)
grep -c "Toggle\|Button.*onClick.*toggle\|visible.*Metrics" original-file.tsx
# If > 2 → INTERACTIVE CONCERNS NOT EXTRACTED

# 8. Check for business logic remaining inline (should be minimal)
grep -c "const calculate\|const format\|\.reduce\|\.map.*=>" original-file.tsx
# If > 3 → BUSINESS LOGIC NOT EXTRACTED
```

**❌ IF ANY CHECK FAILS:**

1. **STOP immediately**
2. **Complete the replacement** by removing original JSX and adding component usage
3. **Only then** proceed to QA

**✅ ONLY PROCEED TO QA IF ALL CHECKS PASS**

## 🚨 MANDATORY POST-REFACTOR QUALITY ASSURANCE 🚨

**⚠️ ABSOLUTELY CRITICAL: NEVER, EVER mark work as "complete" or claim success without following these steps in exact order:**

**🛑 REFACTORING RULE: If `npm run tsc` OR `npm run lint` shows ANY errors, the refactoring is INCOMPLETE and FAILED.**

### Step 1: Iterative TypeScript & Linting Fix - NO EXCEPTIONS

**⚠️ ABSOLUTELY CRITICAL**: Run these commands in sequence, iterating until BOTH pass without errors:

```bash
npm run tsc    # Must show 0 errors before continuing
npm run lint   # Must show 0 errors before continuing
```

**🔥 ITERATIVE REQUIREMENT: Keep running `npm run tsc` → fix errors → `npm run lint` → fix errors → repeat UNTIL BOTH commands show 0 errors.**

**❌ NEVER STOP THIS CYCLE UNTIL SUCCESS**
**❌ NEVER MARK TODOS AS COMPLETED UNTIL SUCCESS**
**❌ NEVER CLAIM REFACTORING IS DONE UNTIL SUCCESS**
**❌ NEVER TELL USER "COMPLETED" UNTIL SUCCESS**

- **TypeScript Issues**: Type mismatches, missing imports, incorrect interface usage
- **Linting Issues**: Unused variables, imports, etc. **ACROSS THE ENTIRE CODEBASE**
- **⚠️ CRITICAL**: Linting errors may appear in **CONSUMING COMPONENTS** when refactoring hooks/utilities
- **Common Fixes**:
  - Remove unused imports: `import { unused } from '...'` ❌
  - Prefix unused variables with `_`: `variable` → `_variable` ✅
  - Remove unused functions and constants
  - **Fix errors in components that import your refactored code**
- **Example**: When refactoring domain hooks (`/hooks/api/[domain]/*`), check for lint errors in consuming domain components (`/app/()[domain]/*`)

**❌ NEVER proceed to Step 2 until BOTH tsc AND lint pass with 0 errors**

### Step 2: Apply Code Formatting (ONLY AFTER Step 1 Complete)

```bash
npm run format
```

- **Action**: Apply consistent Prettier formatting
- **Only run this AFTER** both tsc and lint are completely clean

### 🔥 ABSOLUTE REFACTOR COMPLETION CRITERIA - NO EXCEPTIONS:

**🛑 WORK IS ONLY "COMPLETE" WHEN ALL OF THESE ARE TRUE:**

- ✅ **ITERATIVE CYCLE SUCCESSFUL**: `npm run tsc` shows "✓ Compiled successfully" or exits with code 0
- ✅ **ITERATIVE CYCLE SUCCESSFUL**: `npm run lint` shows no errors or exits with code 0
- ✅ **BOTH COMMANDS PASS TOGETHER**: Run them back-to-back and both succeed
- ✅ `npm run format` → **completed successfully** (only after above cycle succeeds)
- ✅ All functionality working correctly in browser (if applicable)
- ✅ Components import directly from utils/, no re-export files
- ✅ No broken JSX, missing imports, or syntax errors

**🚨 COMPLETION VERIFICATION COMMANDS:**

```bash
# These MUST ALL return success (exit code 0) before claiming completion:
npm run tsc && npm run lint && npm run format
```

**❌ WORK IS **NOT** COMPLETE IF ANY OF THESE ARE TRUE:**

- ❌ `npm run tsc` shows ANY TypeScript errors
- ❌ `npm run lint` shows ANY linting errors
- ❌ Compilation fails or shows syntax errors
- ❌ Missing imports or broken JSX tags
- ❌ TODO comments marked as "completed" in task list
- ❌ User told work is "finished" or "successful"

**❌ NEVER SKIP OR IGNORE ANY STEP - Quality is non-negotiable!**
**❌ NEVER run format until both tsc AND lint pass completely!**
**❌ NEVER mark tasks complete without running the verification commands!**
**❌ NEVER tell user work is done without proof of success!**

## Code Review Checklist

**🚨 PRE-REFACTOR ANALYSIS (MANDATORY FIRST STEPS):**

- [ ] **Read all files that will be modified to understand current structure**
- [ ] **Check imports/exports in existing files to verify what's available**
- [ ] **Verify current types and what components expect vs what hooks return**
- [ ] **List directory contents to see what files actually exist**
- [ ] **Understand current data flow and dependencies before changing anything**

Before any code changes:

- [ ] API calls use React Query hooks
- [ ] Styling uses Tailwind classes only
- [ ] PopoverProvider state accessed through `usePopup` hook
- [ ] Object literals used instead of functions/switch statements for simple mappings
- [ ] Proper loading states implemented
- [ ] Error handling follows automatic patterns
- [ ] Naming conventions followed (kebab-case folders, PascalCase components)
- [ ] No unnecessary files created
- [ ] Responsive design considered (use `md:`, `lg:` prefixes)
- [ ] TypeScript types properly defined and sourced from API hooks when possible
- [ ] Constants use ALL_CAPS with kebab-case file names and `export const`
- [ ] **Constants co-located with components that use them, not at top of large files**
- [ ] Regex patterns checked in `/constants/regex/` before creating new ones
- [ ] Utilities properly co-located or moved to `/lib/` if shared
- [ ] Skeletons created following dashboard-card-skeleton pattern
- [ ] **Component patterns extracted if repeated 2+ times or complex**
- [ ] **DRY principle followed: generic reusable components created first**
- [ ] **Composition components use generic components, not repeated structures**
- [ ] Folder structure follows dashboard reference for complex components
- [ ] Async components wrapped with Suspense and appropriate fallbacks
- [ ] Suspense boundaries placed granularly, not around entire pages
- [ ] Component props declared in interfaces before component definition
- [ ] Custom types co-located in parent components and exported for children
- [ ] No centralized `types.ts` files created
- [ ] **All unused imports and variables removed**
- [ ] **All TypeScript and linting errors resolved**
- [ ] **Generic loading states replaced with specific skeleton components**
- [ ] **Repeated card/section patterns extracted into reusable components**
- [ ] **CRITICAL: No broken code left after extracting components**
- [ ] **CRITICAL: No unused React hooks imported**
- [ ] **CRITICAL: No references to extracted state/functions**
- [ ] **CRITICAL: Component actually works without linting errors**
- [ ] **🚨 MANDATORY: ITERATIVE QA - both `npm run tsc` AND `npm run lint` pass with 0 errors**
- [ ] **🚨 MANDATORY: All consuming components checked for unused variables after refactoring**
- [ ] **🚨 MANDATORY: Factory functions moved to own files in utils/ folder**
- [ ] **🚨 MANDATORY: NO main utility re-export files - components import directly from utils/**
- [ ] **🚨 MANDATORY: `npm run format` completed successfully ONLY after tsc + lint both pass**
- [ ] **🚨 MANDATORY: Iterative QA process (tsc → lint → repeat → format)**
- [ ] **🚨 MANDATORY: 100% feature parity with original - NO TODO comments for core functionality**
- [ ] **🚨 MANDATORY: All existing functionality preserved and working in refactored version**
- [ ] **🚨 MANDATORY: EXTRACTION + REPLACEMENT completed - original JSX removed and replaced with component usage**
- [ ] **🚨 MANDATORY: No TooltipProvider wrappers in composition components - HoverTooltip used in individual components**
- [ ] **🚨 MANDATORY: File size dramatically reduced after extraction (original should be ~50 lines if was 2000+ lines)**

## Context Providers Available

**Authentication & User Management:**

- `AuthProvider` - user authentication and permissions
- `GoogleAuthProvider` - Google authentication integration
- `UserProfileProvider` - user profile data and settings

**Data & State Management:**

- `QueryProvider` - React Query configuration and client
- `PeriodProvider` - date range filtering and time periods
- `TasksProvider` - task-specific state management
- `CallLogsProvider` - call logs state and filtering
- `NotificationsProvider` - notifications system and real-time updates

**UI & Layout:**

- `ThemeProvider` - dark/light theme management (next-themes)
- `SidebarProvider` - sidebar state and navigation
- `TopBarProvider` - top bar state and actions
- `PopupProvider` - modal and popup state management
- `SheetProvider` - sheet/drawer component state

**Search & Filtering:**

- `CallLogSearchProvider` - call logs search functionality
- `TaskSearchProvider` - tasks search and filtering

**Organization & Settings:**

- `OrganizationSettingsProvider` - org settings and configuration
- `OrgGroupViewProvider` - organization group view state

**Analytics:**

- `PostHogProvider` - analytics and user tracking

**Always use the corresponding custom hooks (`useAuth`, `usePeriod`, `useQuery`, `usePopup`, etc.) to access provider data.**

