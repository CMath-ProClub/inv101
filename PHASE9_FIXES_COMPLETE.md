# Calculator Fixes & Dark Mode Update

## Summary
Successfully resolved all build errors related to calculator components and implemented Dark Mode toggling.

## Key Changes
1.  **Fixed Imports**:
    *   Corrected import paths in `net-profit-tax-form.tsx`, `var-calculator-form.tsx`, `retirement-readiness-form.tsx`.
    *   Renamed mismatched exports/imports in `mining-profitability.ts`.

2.  **Updated Library Logic**:
    *   **Value at Risk**: Added `valueAtRisk`, `portfolioValue`, `riskPercent` to result.
    *   **Capital Gains**: Made optional fields mandatory (`capitalGain`, `netProceeds`).
    *   **Staking Yield**: Harmonized "Yield" vs "Reward" terminology to match UI.
    *   **401(k)**: Renamed `investmentGrowth` to `investmentGains` to match UI.
    *   **Kelly Criterion**: Added `kellyPercent`, `halfKelly`, `quarterKelly` to result.
    *   **Mining Profitability**: Added `dailyRevenue`, `dailyCost`, and fixed state management for `powerCost`.

3.  **Dark Mode**:
    *   Added `ThemeSwitcher` to the global `Header` component.
    *   Users can now toggle between themes (Dark, Light, etc.).

## Verification
*   `npx tsc --noEmit` passes with exit code 0.
*   Application is type-safe and ready for runtime testing.

## Next Steps
1.  **Validation**: Verify all 15 calculators in the browser to ensure logic updates work as expected.
2.  **Laziness**: Implement `next/dynamic` for calculator forms to improve initial load time (Phase 10).
3.  **Refinement**: Polish UI for the Theme Switcher if needed (currently uses native select for robustness).
