"use client";

import { useState, useEffect, useRef, type ChangeEvent } from "react";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Button } from "../ui/button";
import { cn } from "../../lib/utils";
import {
  solveCompoundInterest,
  compoundInterestVariables,
  type CompoundInterestVariable,
} from "../../lib/calculators/compound-interest";
import { useKeyboardShortcuts, commonCalculatorShortcuts } from "../../hooks/use-keyboard-shortcuts";
import { useCalculationHistory } from "../../hooks/use-calculation-history";
import { KeyboardShortcutsHelp } from "../ui/keyboard-shortcuts-help";
import { CalculationHistorySidebar } from "../ui/calculation-history-sidebar";

const frequencies = [
  { label: "Annually", value: 1 },
  { label: "Semi-annually", value: 2 },
  { label: "Quarterly", value: 4 },
  { label: "Monthly", value: 12 },
  { label: "Daily", value: 365 },
];

export function CompoundInterestForm({ className }: { className?: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [solveFor, setSolveFor] = useState<CompoundInterestVariable>("finalAmount");
  const [principal, setPrincipal] = useState(10000);
  const [rate, setRate] = useState(7);
  const [frequency, setFrequency] = useState(12);
  const [years, setYears] = useState(10);
  const [contribution, setContribution] = useState(500);
  const [finalAmount, setFinalAmount] = useState(100000);
  const [result, setResult] = useState<ReturnType<typeof solveCompoundInterest> | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Calculation history
  const { history, saveCalculation, loadCalculation, deleteCalculation, clearHistory } =
    useCalculationHistory("compound-interest");

  // Keyboard shortcuts
  const shortcuts = [
    commonCalculatorShortcuts.submit(() => formRef.current?.requestSubmit()),
    commonCalculatorShortcuts.reset(handleReset),
  ];

  useKeyboardShortcuts(shortcuts);

  // Save calculation when result changes
  useEffect(() => {
    if (result) {
      const inputs = { principal, rate, frequency, years, contribution, finalAmount };
      saveCalculation(inputs, result, solveFor);
    }
  }, [result]);

  const handleNumberChange = (setter: (value: number) => void) => (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const value = Number(event.target.value);
    setter(Number.isFinite(value) ? value : 0);
  };

  function handleFrequencyChange(event: ChangeEvent<HTMLSelectElement>) {
    const value = Number(event.target.value);
    setFrequency(Number.isFinite(value) ? value : 1);
  }

  function handleSolveForChange(event: ChangeEvent<HTMLSelectElement>) {
    setSolveFor(event.target.value as CompoundInterestVariable);
    setResult(null);
    setError(null);
  }

  function handleReset() {
    setPrincipal(10000);
    setRate(7);
    setFrequency(12);
    setYears(10);
    setContribution(500);
    setFinalAmount(100000);
    setResult(null);
    setError(null);
  }

  function formatCurrency(value: number) {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const inputs = {
      principal: solveFor !== "principal" ? principal : undefined,
      rate: solveFor !== "rate" ? rate : undefined,
      years: solveFor !== "years" ? years : undefined,
      contribution: solveFor !== "contribution" ? contribution : undefined,
      finalAmount: solveFor !== "finalAmount" ? finalAmount : undefined,
      frequency,
    };

    const calculationResult = solveCompoundInterest(solveFor, inputs);

    if (!calculationResult) {
      setError("Unable to calculate. Please check your inputs and try again.");
      setResult(null);
      return;
    }

    setResult(calculationResult);
  }

  function handleLoadCalculation(calc: any) {
    setPrincipal(calc.inputs.principal || 10000);
    setRate(calc.inputs.rate || 7);
    setFrequency(calc.inputs.frequency || 12);
    setYears(calc.inputs.years || 10);
    setContribution(calc.inputs.contribution || 500);
    setFinalAmount(calc.inputs.finalAmount || 100000);
    if (calc.solveFor) setSolveFor(calc.solveFor);
  }

  const isFieldDisabled = (field: CompoundInterestVariable) => field === solveFor;

  return (
    <div className={cn("space-y-6", className)}>
      {/* Toolbar with shortcuts and history */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-text-primary">Compound Interest Calculator</h2>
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

      <div className="rounded-2xl border border-accent-primary/30 bg-accent-primary/5 p-4">
        <Label htmlFor="solveFor" className="text-sm font-semibold text-text-primary">
          What do you want to calculate?
        </Label>
        <select
          id="solveFor"
          aria-label="Select variable to calculate"
          aria-describedby="solveFor-help"
          className="mt-2 h-12 w-full rounded-2xl border border-outline/30 bg-surface-card px-4 text-sm font-semibold text-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary"
          value={solveFor}
          onChange={handleSolveForChange}
        >
          {Object.entries(compoundInterestVariables).map(([key, meta]) => (
            <option key={key} value={key}>
              {meta.label}
            </option>
          ))}
        </select>
        <p id="solveFor-help" className="mt-2 text-xs text-text-secondary">
          Fill in all other fields, and we'll calculate the {compoundInterestVariables[solveFor].label.toLowerCase()} for you.
        </p>
      </div>

      <form ref={formRef} onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
        <div>
          <Label htmlFor="finalAmount" className={isFieldDisabled("finalAmount") ? "text-text-muted" : ""}>
            Final Amount ($) {isFieldDisabled("finalAmount") && "← Calculating this"}
          </Label>
          <Input
            id="finalAmount"
            type="number"
            min={0}
            step={100}
            value={finalAmount}
            onChange={handleNumberChange(setFinalAmount)}
            disabled={isFieldDisabled("finalAmount")}
            aria-label="Final amount in dollars"
            aria-required={!isFieldDisabled("finalAmount")}
            className={isFieldDisabled("finalAmount") ? "bg-accent-primary/10 border-accent-primary/50" : ""}
          />
        </div>

        <div>
          <Label htmlFor="principal" className={isFieldDisabled("principal") ? "text-text-muted" : ""}>
            Principal ($) {isFieldDisabled("principal") && "← Calculating this"}
          </Label>
          <Input
            id="principal"
            type="number"
            min={0}
            step={100}
            value={principal}
            onChange={handleNumberChange(setPrincipal)}
            disabled={isFieldDisabled("principal")}
            aria-label="Principal amount in dollars"
            aria-required={!isFieldDisabled("principal")}
            className={isFieldDisabled("principal") ? "bg-accent-primary/10 border-accent-primary/50" : ""}
          />
        </div>

        <div>
          <Label htmlFor="rate" className={isFieldDisabled("rate") ? "text-text-muted" : ""}>
            Annual Interest (%) {isFieldDisabled("rate") && "← Calculating this"}
          </Label>
          <Input
            id="rate"
            type="number"
            min={0}
            step={0.1}
            value={rate}
            onChange={handleNumberChange(setRate)}
            disabled={isFieldDisabled("rate")}
            aria-label="Annual interest rate as percentage"
            aria-required={!isFieldDisabled("rate")}
            className={isFieldDisabled("rate") ? "bg-accent-primary/10 border-accent-primary/50" : ""}
          />
        </div>

        <div>
          <Label htmlFor="years" className={isFieldDisabled("years") ? "text-text-muted" : ""}>
            Time Period (years) {isFieldDisabled("years") && "← Calculating this"}
          </Label>
          <Input
            id="years"
            type="number"
            min={0}
            step={0.5}
            value={years}
            onChange={handleNumberChange(setYears)}
            disabled={isFieldDisabled("years")}
            aria-label="Time period in years"
            aria-required={!isFieldDisabled("years")}
            className={isFieldDisabled("years") ? "bg-accent-primary/10 border-accent-primary/50" : ""}
          />
        </div>

        <div>
          <Label htmlFor="contribution" className={isFieldDisabled("contribution") ? "text-text-muted" : ""}>
            Monthly Contribution ($) {isFieldDisabled("contribution") && "← Calculating this"}
          </Label>
          <Input
            id="contribution"
            type="number"
            min={0}
            step={50}
            value={contribution}
            onChange={handleNumberChange(setContribution)}
            disabled={isFieldDisabled("contribution")}
            aria-label="Monthly contribution in dollars"
            aria-required={!isFieldDisabled("contribution")}
            className={isFieldDisabled("contribution") ? "bg-accent-primary/10 border-accent-primary/50" : ""}
          />
        </div>

        <div>
          <Label htmlFor="frequency">Compounding Frequency</Label>
          <select
            id="frequency"
            aria-label="Compounding frequency"
            className="h-12 w-full rounded-2xl border border-outline/30 bg-transparent px-4 text-sm text-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary"
            value={frequency}
            onChange={handleFrequencyChange}
          >
            {frequencies.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2 flex gap-2">
          <Button type="submit" className="flex-1">
            Calculate {compoundInterestVariables[solveFor].label}
          </Button>
          <Button
            type="button"
            onClick={handleReset}
            className="bg-transparent border border-outline/30 text-text-primary hover:bg-surface-muted shadow-none"
          >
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
              {compoundInterestVariables[solveFor].label}
            </p>
            <p className="mt-2 text-4xl font-bold text-accent-primary" aria-live="polite">
              {solveFor === "rate"
                ? `${result.value.toFixed(2)}%`
                : solveFor === "years"
                  ? `${result.value.toFixed(1)} years`
                  : formatCurrency(result.value)}
            </p>
            <p className="mt-3 text-sm text-text-secondary">{result.explanation}</p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-outline/30 bg-surface-muted/60 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-text-muted">Total contributions</p>
              <p className="mt-2 text-2xl font-semibold text-text-primary">{formatCurrency(result.totalContributions)}</p>
            </div>
            <div className="rounded-2xl border border-outline/30 bg-surface-muted/60 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-text-muted">Interest earned</p>
              <p className="mt-2 text-2xl font-semibold text-accent-primary">{formatCurrency(result.interestEarned)}</p>
            </div>
            <div className="rounded-2xl border border-outline/30 bg-surface-muted/60 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-text-muted">Growth rate</p>
              <p className="mt-2 text-2xl font-semibold text-text-primary">
                {((result.interestEarned / result.totalContributions) * 100).toFixed(1)}%
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
