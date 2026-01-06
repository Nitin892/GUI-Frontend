# UI Components Library

A collection of reusable React components for the PDFGUI application.

## Components

### TabGroup

Modern tab navigation component with slate background.

**Props:**
- `value` (string): Currently active tab value
- `onValueChange` (function): Callback when tab changes
- `children` (ReactNode): Tab components
- `className` (string): Additional CSS classes

**Usage:**
```jsx
import { TabGroup } from './components/ui';

const [activeTab, setActiveTab] = useState('config');

<TabGroup value={activeTab} onValueChange={setActiveTab}>
  <TabGroup.Tab value="config">Configuration</TabGroup.Tab>
  <TabGroup.Tab value="constraints">Constraints</TabGroup.Tab>
  <TabGroup.Tab value="result">Result</TabGroup.Tab>
</TabGroup>
```

**Example in Components:**
- DataSetConfiguration.jsx
- PhaseConfiguration.jsx
- DataTable.jsx

---

### Button

Versatile button component with multiple variants and sizes.

**Props:**
- `variant` (string): "primary" | "secondary" | "outline" | "ghost" | "danger"
- `size` (string): "sm" | "md" | "lg"
- `icon` (ReactNode): Optional icon to display before text
- `disabled` (boolean): Whether button is disabled
- `fullWidth` (boolean): Whether button takes full width
- `onClick` (function): Click handler
- `className` (string): Additional CSS classes

**Usage:**
```jsx
import { Button } from './components/ui';
import { PlayIcon } from '@heroicons/react/24/outline';

// Primary button with icon
<Button
  variant="primary"
  icon={<PlayIcon className="w-5 h-5" />}
  onClick={handleStart}
>
  Start Fit
</Button>

// Secondary button
<Button variant="secondary" size="sm">
  Cancel
</Button>

// Icon-only button
<Button variant="ghost" icon={<PlayIcon />} />
```

**Variants:**
- `primary`: Red background (#E83F24), white text - for main actions
- `secondary`: White background with border - for secondary actions
- `outline`: Transparent with colored border - for tertiary actions
- `ghost`: Transparent with hover effect - for subtle actions
- `danger`: Red background - for destructive actions

**Example in Components:**
- ActionButtons.jsx

---

### Card

Container component for content sections.

**Props:**
- `title` (string): Optional card title
- `headerAction` (ReactNode): Optional action component in header
- `padding` (string): "sm" | "md" | "lg"
- `noPadding` (boolean): Remove all padding
- `children` (ReactNode): Card content
- `className` (string): Additional CSS classes

**Usage:**
```jsx
import { Card } from './components/ui';

// Simple card
<Card padding="lg">
  <p>Card content</p>
</Card>

// Card with title
<Card title="Configuration Settings">
  <p>Card content</p>
</Card>

// Card with header action
<Card
  title="Phase Configuration"
  headerAction={<Button size="sm">Edit</Button>}
>
  <p>Card content</p>
</Card>
```

---

### EmptyState

Component for displaying empty states with optional action.

**Props:**
- `icon` (string): URL or path to icon/illustration
- `title` (string): Empty state title
- `description` (string): Empty state description
- `actionLabel` (string): Label for action button
- `onAction` (function): Handler for action button
- `customAction` (ReactNode): Custom action component
- `className` (string): Additional CSS classes

**Usage:**
```jsx
import { EmptyState } from './components/ui';
import AnalysisIconSvg from '../assets/icons/analysis-icon.svg';

<EmptyState
  icon={AnalysisIconSvg}
  title="No fits created yet"
  description="Get started by creating your first fit"
  actionLabel="Create New Fit"
  onAction={handleCreateFit}
/>

// With custom action
<EmptyState
  icon={InsertIconSvg}
  title="Ready to insert data"
  customAction={
    <Button variant="primary" size="lg" onClick={handleInsert}>
      Insert Data
    </Button>
  }
/>
```

**Example in Components:**
- Analysis.jsx

---

### Input

Form input component with label, error states, and helper text.

**Props:**
- `label` (string): Input label
- `placeholder` (string): Input placeholder
- `value` (string): Input value
- `onChange` (function): Change handler
- `disabled` (boolean): Whether input is disabled
- `readOnly` (boolean): Whether input is read-only
- `error` (string): Error message
- `helperText` (string): Helper text
- `size` (string): "sm" | "md" | "lg"
- `type` (string): Input type (text, number, email, etc.)
- `className` (string): Additional CSS classes

**Usage:**
```jsx
import { Input } from './components/ui';

// Basic input
<Input
  label="Scale Factor"
  value={scaleFactor}
  onChange={(e) => setScaleFactor(e.target.value)}
  placeholder="Enter value"
/>

// Input with error
<Input
  label="Email"
  value={email}
  onChange={handleEmailChange}
  error="Invalid email format"
/>

// Input with helper text
<Input
  label="Temperature"
  value={temperature}
  onChange={handleChange}
  helperText="Enter temperature in Kelvin"
/>

// Read-only input
<Input
  label="Result"
  value={result}
  readOnly
/>
```

---

## Import Methods

### Named Imports (Recommended)
```jsx
import { Button, Card, TabGroup, Input, EmptyState } from './components/ui';
```

### Default Imports
```jsx
import Button from './components/ui/Button';
import Card from './components/ui/Card';
```

---

## Design System

### Colors
- **Primary**: `#E83F24` (Red)
- **Secondary**: Gray scale
- **Border**: `border-gray-300`
- **Text**: `text-gray-700`

### Spacing
- Small: `gap-2`, `p-2`
- Medium: `gap-3`, `p-3`
- Large: `gap-4`, `p-4`

### Border Radius
- Small: `rounded`
- Medium: `rounded-md`
- Large: `rounded-lg`
- Extra Large: `rounded-xl`

### Shadows
- Small: `shadow-sm`
- Medium: `shadow-md`
- Large: `shadow-lg`

---

## Migration Guide

### Updating Existing Components

#### Old TabGroup Pattern:
```jsx
<div className="flex gap-0 mb-4 -mx-6 -mt-6">
  <button
    onClick={() => setActiveSection("configuration")}
    className={`px-6 py-3 text-sm font-medium flex-1 border-r border-gray-300 ${
      activeSection === "configuration"
        ? "text-white bg-[#E83F24]"
        : "text-gray-700 bg-gray-200 hover:bg-gray-300"
    }`}
  >
    Configuration
  </button>
</div>
```

#### New TabGroup Pattern:
```jsx
import { TabGroup } from './components/ui';

<TabGroup value={activeSection} onValueChange={setActiveSection}>
  <TabGroup.Tab value="configuration">Configuration</TabGroup.Tab>
  <TabGroup.Tab value="constraints">Constraints</TabGroup.Tab>
  <TabGroup.Tab value="result">Result</TabGroup.Tab>
</TabGroup>
```

---

## Best Practices

1. **Consistency**: Use UI components throughout the application for consistent look and feel
2. **Accessibility**: All components include proper ARIA labels and semantic HTML
3. **Responsiveness**: Components are designed to work on different screen sizes
4. **Customization**: Use `className` prop to add custom styles when needed
5. **Icons**: Use Heroicons for all icon needs for consistency

---

## Future Enhancements

- [ ] Add Toast notification component
- [ ] Add Modal/Dialog component
- [ ] Add Dropdown/Select component
- [ ] Add Table component
- [ ] Add Tooltip component (standalone from Radix UI)
- [ ] Add Badge component
- [ ] Add Spinner/Loading component
- [ ] Add Checkbox and Radio components
- [ ] Add Toggle/Switch component
- [ ] Add DatePicker component

---

## Contributing

When adding new components:
1. Follow the existing component structure
2. Include comprehensive prop documentation
3. Add usage examples
4. Update this README
5. Ensure accessibility standards are met
6. Test on different screen sizes
