# Calculator Enhancement Script

This document provides the pattern for enhancing all calculator forms with:
- Keyboard shortcuts
- Calculation history
- ARIA labels for accessibility
- Reset functionality

## Files to Enhance

1. ✅ compound-interest-form.tsx (DONE - Example)
2. ⏳ roi-calculator-form.tsx
3. ⏳ dividend-yield-calculator-form.tsx
4. ⏳ pe-ratio-calculator-form.tsx
5. ⏳ kelly-calculator-form.tsx
6. ⏳ position-sizing-form.tsx
7. ⏳ var-calculator-form.tsx
8. ⏳ k401-growth-calculator-form.tsx
9. ⏳ retirement-readiness-form.tsx
10. ⏳ capital-gains-calculator-form.tsx
11. ⏳ net-profit-tax-form.tsx
12. ⏳ staking-yield-calculator-form.tsx
13. ⏳ mining-profitability-form.tsx

## Enhancement Pattern

### 1. Add Imports
```tsx
import { useEffect, useRef } from "react"; // Add useEffect and useRef
import { useKeyboardShortcuts, commonCalculatorShortcuts } from "../../hooks/use-keyboard-shortcuts";
import { useCalculationHistory } from "../../hooks/use-calculation-history";
import { KeyboardShortcutsHelp } from "../ui/keyboard-shortcuts-help";
import { CalculationHistorySidebar } from "../ui/calculation-history-sidebar";
```

### 2. Add State and Hooks
```tsx
const formRef = useRef<HTMLFormElement>(null);

// Calculation history
const { history, saveCalculation, loadCalculation, deleteCalculation, clearHistory } = 
  useCalculationHistory("calculator-name");

// Keyboard shortcuts
const shortcuts = [
  commonCalculatorShortcuts.submit(() => formRef.current?.requestSubmit()),
  commonCalculatorShortcuts.reset(handleReset),
];

useKeyboardShortcuts(shortcuts);

// Save calculation when result changes
useEffect(() => {
  if (result) {
    const inputs = { /* all input values */ };
    saveCalculation(inputs, result, solveFor);
  }
}, [result]);
```

### 3. Add Reset Handler
```tsx
function handleReset() {
  // Reset all state to default values
  setVariable1(defaultValue1);
  setVariable2(defaultValue2);
  // ...
  setResult(null);
  setError(null);
}
```

### 4. Add Load Handler
```tsx
function handleLoadCalculation(calc: any) {
  setVariable1(calc.inputs.variable1 || defaultValue1);
  setVariable2(calc.inputs.variable2 || defaultValue2);
  // ...
  if (calc.solveFor) setSolveFor(calc.solveFor);
}
```

### 5. Add Toolbar
```tsx
<div className="flex items-center justify-between">
  <h2 className="text-xl font-semibold text-text-primary">Calculator Name</h2>
  <div className="flex gap-2">
    <KeyboardShortcutsHelp shortcuts={shortcuts} />
    <CalculationHistorySidebar
      history={history}
      onLoad={handleLoadCalculation}
      onDelete={deleteCalculation}
      onClear={clearHistory}
    />
  </div>
</div>
```

### 6. Add ARIA Labels to Inputs
```tsx
<Input
  id="fieldName"
  aria-label="Descriptive label"
  aria-required={!isFieldDisabled("fieldName")}
  // ... other props
/>

<select
  id="selectName"
  aria-label="Descriptive label"
  aria-describedby="selectName-help"
  // ... other props
/>
```

### 7. Add Reset Button
```tsx
<div className="md:col-span-2 flex gap-2">
  <Button type="submit" className="flex-1">
    Calculate {variablesObject[solveFor].label}
  </Button>
  <Button 
    type="button" 
    onClick={handleReset}
    className="bg-transparent border border-outline/30 text-text-primary hover:bg-surface-muted shadow-none"
  >
    Reset
  </Button>
</div>
```

### 8. Add ARIA Roles to Results
```tsx
{error && (
  <div role="alert" className="...">
    <p>{error}</p>
  </div>
)}

{result && (
  <div role="region" aria-label="Calculation results" className="...">
    <p aria-live="polite">{result.value}</p>
    // ... rest of results
  </div>
)}
```

### 9. Add Form Ref
```tsx
<form ref={formRef} onSubmit={handleSubmit} className="...">
```

## Calculator-Specific Names

- compound-interest: "compound-interest"
- roi-calculator: "roi"
- dividend-yield: "dividend-yield"
- pe-ratio: "pe-ratio"
- kelly-criterion: "kelly-criterion"
- position-sizing: "position-sizing"
- var: "value-at-risk"
- k401-growth: "401k-growth"
- retirement-readiness: "retirement-readiness"
- capital-gains: "capital-gains"
- net-profit-tax: "net-profit-tax"
- staking-yield: "staking-yield"
- mining-profitability: "mining-profitability"

## Progress Tracking

- [x] compound-interest-form.tsx
- [ ] roi-calculator-form.tsx
- [ ] dividend-yield-calculator-form.tsx
- [ ] pe-ratio-calculator-form.tsx
- [ ] kelly-calculator-form.tsx
- [ ] position-sizing-form.tsx
- [ ] var-calculator-form.tsx
- [ ] k401-growth-calculator-form.tsx
- [ ] retirement-readiness-form.tsx
- [ ] capital-gains-calculator-form.tsx
- [ ] net-profit-tax-form.tsx
- [ ] staking-yield-calculator-form.tsx
- [ ] mining-profitability-form.tsx
