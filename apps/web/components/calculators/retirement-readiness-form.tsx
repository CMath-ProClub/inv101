"use client";

import { useState, useEffect, useRef, type ChangeEvent } from "react";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Button } from "../ui/button";
import { cn } from "../../lib/utils";
import {
  solveRetirement,
  retirementVariables,
  type RetirementVariable,
} from "../../lib/calculators/retirement-savings";
import { useKeyboardShortcuts, commonCalculatorShortcuts } from "../../hooks/use-keyboard-shortcuts";
import { useCalculationHistory } from "../../hooks/use-calculation-history";
import { KeyboardShortcutsHelp } from "../ui/keyboard-shortcuts-help";
import { CalculationHistorySidebar } from "../ui/calculation-history-sidebar";

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 });

export function RetirementReadinessForm({ className }: { className?: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [solveFor, setSolveFor] = useState<RetirementVariable>("requiredSavings");
  const [requiredSavings, setRequiredSavings] = useState(1000000);
  const [monthlyExpenses, setMonthlyExpenses] = useState(5000);
  const [yearsInRetirement, setYearsInRetirement] = useState(30);
  const [returnRate, setReturnRate] = useState(5);
  const [inflationRate, setInflationRate] = useState(2.5);
  const [result, setResult] = useState<ReturnType<typeof solveRetirement> | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { history, saveCalculation, loadCalculation, deleteCalculation, clearHistory } = useCalculationHistory("retirement-readiness");

  const shortcuts = [
    commonCalculatorShortcuts.submit(() => formRef.current?.requestSubmit()),
    commonCalculatorShortcuts.reset(handleReset),
  ];

  useKeyboardShortcuts(shortcuts);

  useEffect(() => {
    if (result) {
      saveCalculation({ requiredSavings, monthlyExpenses, yearsInRetirement, returnRate, inflationRate }, result, solveFor);
    }
  }, [result]);

  const handleNumberChange = (setter: (value: number) => void) => (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const value = Number(event.target.value);
    setter(Number.isFinite(value) ? value : 0);
  };

  function handleSolveForChange(event: ChangeEvent<HTMLSelectElement>) {
    setSolveFor(event.target.value as RetirementVariable);
    setResult(null);
    setError(null);
  }

  function handleReset() {
    setRequiredSavings(1000000);
    setMonthlyExpenses(5000);
    setYearsInRetirement(30);
    setReturnRate(5);
    setInflationRate(2.5);
    setResult(null);
    setError(null);
  }

  function handleLoadCalculation(calc: any) {
    setRequiredSavings(calc.inputs.requiredSavings || 1000000);
    setMonthlyExpenses(calc.inputs.monthlyExpenses || 5000);
    setYearsInRetirement(calc.inputs.yearsInRetirement || 30);
    setReturnRate(calc.inputs.returnRate || 5);
    setInflationRate(calc.inputs.inflationRate || 2.5);
    if (calc.solveFor) setSolveFor(calc.solveFor);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const inputs = {
      requiredSavings: solveFor !== "requiredSavings" ? requiredSavings : undefined,
      monthlyExpenses: solveFor !== "monthlyExpenses" ? monthlyExpenses : undefined,
      yearsInRetirement: solveFor !== "yearsInRetirement" ? yearsInRetirement : undefined,
      returnRate,
      inflationRate,
    };

    const calculationResult = solveRetirement(solveFor, inputs);

    if (!calculationResult) {
      setError("Unable to calculate. Please check your inputs and try again.");
      setResult(null);
      return;
    }

    setResult(calculationResult);
  }

  const isFieldDisabled = (field: RetirementVariable) => field === solveFor;

  return (
    <div className={cn("space-y-6", className)}>
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-text-primary">Retirement Readiness Calculator</h2>
        <div className="flex gap-2">
          <KeyboardShortcutsHelp shortcuts={shortcuts} />
          <CalculationHistorySidebar history={history} onLoad={handleLoadCalculation} onDelete={deleteCalculation} onClear={clearHistory} />
        </div>
      </div>

      <div className="rounded-2xl border border-accent-primary/30 bg-accent-primary/5 p-4">
        <Label htmlFor="solveFor" className="text-sm font-semibold text-text-primary">
          What do you want to calculate?
        </Label>
        <select
          id="solveFor"
          aria-label="Select variable to calculate"
          className="mt-2 h-12 w-full rounded-2xl border border-outline/30 bg-surface-card px-4 text-sm font-semibold text-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary"
          value={solveFor}
          onChange={handleSolveForChange}
        >
          {Object.entries(retirementVariables).map(([key, meta]) => (
            <option key={key} value={key}>
              {meta.label}
            </option>
          ))}
        </select>
        <p className="mt-2 text-xs text-text-secondary">
          Fill in all other fields, and we'll calculate the {retirementVariables[solveFor].label.toLowerCase()} for you.
        </p>
      </div>

      <form ref={formRef} onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
        <div>
          <Label htmlFor="requiredSavings" className={isFieldDisabled("requiredSavings") ? "text-text-muted" : ""}>
            Required Savings ($) {isFieldDisabled("requiredSavings") && "← Calculating this"}
          </Label>
          <Input
            id="requiredSavings"
            type="number"
            step={10000}
            min={0}
            value={requiredSavings}
            onChange={handleNumberChange(setRequiredSavings)}
            disabled={isFieldDisabled("requiredSavings")}
            aria-label="Required savings amount"
            aria-required={!isFieldDisabled("requiredSavings")}
            className={isFieldDisabled("requiredSavings") ? "bg-accent-primary/10 border-accent-primary/50" : ""}
          />
        </div>

        <div>
          <Label htmlFor="monthlyExpenses" className={isFieldDisabled("monthlyExpenses") ? "text-text-muted" : ""}>
            Monthly Expenses ($) {isFieldDisabled("monthlyExpenses") && "← Calculating this"}
          </Label>
          <Input
            id="monthlyExpenses"
            type="number"
            step={100}
            min={0}
            value={monthlyExpenses}
            onChange={handleNumberChange(setMonthlyExpenses)}
            disabled={isFieldDisabled("monthlyExpenses")}
            aria-label="Monthly expenses amount"
            aria-required={!isFieldDisabled("monthlyExpenses")}
            className={isFieldDisabled("monthlyExpenses") ? "bg-accent-primary/10 border-accent-primary/50" : ""}
          />
        </div>

        <div>
          <Label htmlFor="yearsInRetirement" className={isFieldDisabled("yearsInRetirement") ? "text-text-muted" : ""}>
            Years in Retirement {isFieldDisabled("yearsInRetirement") && "← Calculating this"}
          </Label>
          <Input
            id="yearsInRetirement"
            type="number"
            step={1}
            min={0}
            value={yearsInRetirement}
            onChange={handleNumberChange(setYearsInRetirement)}
            disabled={isFieldDisabled("yearsInRetirement")}
            aria-label="Years in retirement"
            aria-required={!isFieldDisabled("yearsInRetirement")}
            className={isFieldDisabled("yearsInRetirement") ? "bg-accent-primary/10 border-accent-primary/50" : ""}
          />
        </div>

        <div>
          <Label htmlFor="returnRate">Return Rate (%)</Label>
          <Input
            id="returnRate"
            type="number"
            step={0.1}
            value={returnRate}
            onChange={handleNumberChange(setReturnRate)}
            aria-label="Expected return rate percentage"
          />
        </div>

        <div>
          <Label htmlFor="inflationRate">Inflation Rate (%)</Label>
          <Input
            id="inflationRate"
            type="number"
            step={0.1}
            value={inflationRate}
            onChange={handleNumberChange(setInflationRate)}
            aria-label="Expected inflation rate percentage"
          />
        </div>

        <div className="md:self-end flex gap-2">
          <Button type="submit" className="flex-1">
            Calculate {retirementVariables[solveFor].label}
          </Button>
          <Button type="button" onClick={handleReset} className="bg-transparent border border-outline/30 text-text-primary hover:bg-surface-muted shadow-none">
            Reset
          </Button>
        </div>
      </form>

      {error && (
        <div role="alert" className="rounded-2xl border border-rose-400/30 bg-rose-400/10 p-4">
          <p className="text-sm font-semibold text-rose-400">{error}</p>
        </div>
      )}

      {result && (
        <div role="region" aria-label="Calculation results" className="space-y-4">
          <div className="rounded-2xl border border-accent-primary/30 bg-accent-primary/10 p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-accent-secondary">
              {retirementVariables[solveFor].label}
            </p>
            <p className="mt-2 text-4xl font-bold text-accent-primary" aria-live="polite">
              {solveFor === "yearsInRetirement"
                ? `${result.value.toFixed(1)} years`
                : currency.format(result.value)}
            </p>
            <p className="mt-3 text-sm text-text-secondary">{result.explanation}</p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-outline/30 bg-surface-muted/60 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-text-muted">Annual Expenses</p>
              <p className="mt-2 text-2xl font-semibold text-text-primary">
                {currency.format(result.annualExpenses)}
              </p>
            </div>
            <div className="rounded-2xl border border-outline/30 bg-surface-muted/60 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-text-muted">Total Needed</p>
              <p className="mt-2 text-2xl font-semibold text-accent-primary">
                {currency.format(result.totalNeeded)}
              </p>
            </div>
            <div className="rounded-2xl border border-outline/30 bg-surface-muted/60 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-text-muted">Withdrawal Rate</p>
              <p className="mt-2 text-2xl font-semibold text-text-primary">
                {result.withdrawalRate.toFixed(2)}%
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
