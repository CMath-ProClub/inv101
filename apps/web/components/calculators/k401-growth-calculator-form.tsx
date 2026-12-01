"use client";

import { useState, useEffect, useRef, type ChangeEvent } from "react";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Button } from "../ui/button";
import { cn } from "../../lib/utils";
import {
  solve401k,
  k401Variables,
  type K401Variable,
} from "../../lib/calculators/401k-growth";
import { useKeyboardShortcuts, commonCalculatorShortcuts } from "../../hooks/use-keyboard-shortcuts";
import { useCalculationHistory } from "../../hooks/use-calculation-history";
import { KeyboardShortcutsHelp } from "../ui/keyboard-shortcuts-help";
import { CalculationHistorySidebar } from "../ui/calculation-history-sidebar";

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 });

export function K401GrowthCalculatorForm({ className }: { className?: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [solveFor, setSolveFor] = useState<K401Variable>("finalBalance");
  const [finalBalance, setFinalBalance] = useState(1000000);
  const [initialBalance, setInitialBalance] = useState(50000);
  const [annualContribution, setAnnualContribution] = useState(19500);
  const [years, setYears] = useState(30);
  const [returnRate, setReturnRate] = useState(7);
  const [employerMatch, setEmployerMatch] = useState(50);
  const [result, setResult] = useState<ReturnType<typeof solve401k> | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { history, saveCalculation, loadCalculation, deleteCalculation, clearHistory } = useCalculationHistory("401k-growth");

  const shortcuts = [
    commonCalculatorShortcuts.submit(() => formRef.current?.requestSubmit()),
    commonCalculatorShortcuts.reset(handleReset),
  ];

  useKeyboardShortcuts(shortcuts);

  useEffect(() => {
    if (result) {
      saveCalculation({ finalBalance, initialBalance, annualContribution, years, returnRate, employerMatch }, result, solveFor);
    }
  }, [result]);

  const handleNumberChange = (setter: (value: number) => void) => (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const value = Number(event.target.value);
    setter(Number.isFinite(value) ? value : 0);
  };

  function handleSolveForChange(event: ChangeEvent<HTMLSelectElement>) {
    setSolveFor(event.target.value as K401Variable);
    setResult(null);
    setError(null);
  }

  function handleReset() {
    setFinalBalance(1000000);
    setInitialBalance(50000);
    setAnnualContribution(19500);
    setYears(30);
    setReturnRate(7);
    setEmployerMatch(50);
    setResult(null);
    setError(null);
  }

  function handleLoadCalculation(calc: any) {
    setFinalBalance(calc.inputs.finalBalance || 1000000);
    setInitialBalance(calc.inputs.initialBalance || 50000);
    setAnnualContribution(calc.inputs.annualContribution || 19500);
    setYears(calc.inputs.years || 30);
    setReturnRate(calc.inputs.returnRate || 7);
    setEmployerMatch(calc.inputs.employerMatch || 50);
    if (calc.solveFor) setSolveFor(calc.solveFor);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const inputs = {
      finalBalance: solveFor !== "finalBalance" ? finalBalance : undefined,
      initialBalance: solveFor !== "initialBalance" ? initialBalance : undefined,
      annualContribution: solveFor !== "annualContribution" ? annualContribution : undefined,
      years: solveFor !== "years" ? years : undefined,
      returnRate: solveFor !== "returnRate" ? returnRate : undefined,
      employerMatch,
    };

    const calculationResult = solve401k(solveFor, inputs);

    if (!calculationResult) {
      setError("Unable to calculate. Please check your inputs and try again.");
      setResult(null);
      return;
    }

    setResult(calculationResult);
  }

  const isFieldDisabled = (field: K401Variable) => field === solveFor;

  return (
    <div className={cn("space-y-6", className)}>
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-text-primary">401(k) Growth Calculator</h2>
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
          {Object.entries(k401Variables).map(([key, meta]) => (
            <option key={key} value={key}>
              {meta.label}
            </option>
          ))}
        </select>
        <p className="mt-2 text-xs text-text-secondary">
          Fill in all other fields, and we'll calculate the {k401Variables[solveFor].label.toLowerCase()} for you.
        </p>
      </div>

      <form ref={formRef} onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
        <div>
          <Label htmlFor="finalBalance" className={isFieldDisabled("finalBalance") ? "text-text-muted" : ""}>
            Final Balance ($) {isFieldDisabled("finalBalance") && "← Calculating this"}
          </Label>
          <Input
            id="finalBalance"
            type="number"
            step={1000}
            min={0}
            value={finalBalance}
            onChange={handleNumberChange(setFinalBalance)}
            disabled={isFieldDisabled("finalBalance")}
            aria-label="Final balance amount"
            aria-required={!isFieldDisabled("finalBalance")}
            className={isFieldDisabled("finalBalance") ? "bg-accent-primary/10 border-accent-primary/50" : ""}
          />
        </div>

        <div>
          <Label htmlFor="initialBalance" className={isFieldDisabled("initialBalance") ? "text-text-muted" : ""}>
            Initial Balance ($) {isFieldDisabled("initialBalance") && "← Calculating this"}
          </Label>
          <Input
            id="initialBalance"
            type="number"
            step={1000}
            min={0}
            value={initialBalance}
            onChange={handleNumberChange(setInitialBalance)}
            disabled={isFieldDisabled("initialBalance")}
            aria-label="Initial balance amount"
            aria-required={!isFieldDisabled("initialBalance")}
            className={isFieldDisabled("initialBalance") ? "bg-accent-primary/10 border-accent-primary/50" : ""}
          />
        </div>

        <div>
          <Label htmlFor="annualContribution" className={isFieldDisabled("annualContribution") ? "text-text-muted" : ""}>
            Annual Contribution ($) {isFieldDisabled("annualContribution") && "← Calculating this"}
          </Label>
          <Input
            id="annualContribution"
            type="number"
            step={500}
            min={0}
            value={annualContribution}
            onChange={handleNumberChange(setAnnualContribution)}
            disabled={isFieldDisabled("annualContribution")}
            aria-label="Annual contribution amount"
            aria-required={!isFieldDisabled("annualContribution")}
            className={isFieldDisabled("annualContribution") ? "bg-accent-primary/10 border-accent-primary/50" : ""}
          />
        </div>

        <div>
          <Label htmlFor="years" className={isFieldDisabled("years") ? "text-text-muted" : ""}>
            Years {isFieldDisabled("years") && "← Calculating this"}
          </Label>
          <Input
            id="years"
            type="number"
            step={1}
            min={0}
            value={years}
            onChange={handleNumberChange(setYears)}
            disabled={isFieldDisabled("years")}
            aria-label="Number of years"
            aria-required={!isFieldDisabled("years")}
            className={isFieldDisabled("years") ? "bg-accent-primary/10 border-accent-primary/50" : ""}
          />
        </div>

        <div>
          <Label htmlFor="returnRate" className={isFieldDisabled("returnRate") ? "text-text-muted" : ""}>
            Return Rate (%) {isFieldDisabled("returnRate") && "← Calculating this"}
          </Label>
          <Input
            id="returnRate"
            type="number"
            step={0.1}
            value={returnRate}
            onChange={handleNumberChange(setReturnRate)}
            disabled={isFieldDisabled("returnRate")}
            aria-label="Annual return rate percentage"
            aria-required={!isFieldDisabled("returnRate")}
            className={isFieldDisabled("returnRate") ? "bg-accent-primary/10 border-accent-primary/50" : ""}
          />
        </div>

        <div>
          <Label htmlFor="employerMatch">Employer Match (%)</Label>
          <Input
            id="employerMatch"
            type="number"
            step={5}
            min={0}
            max={100}
            value={employerMatch}
            onChange={handleNumberChange(setEmployerMatch)}
            aria-label="Employer match percentage"
          />
        </div>

        <div className="md:col-span-2 md:flex md:justify-end gap-2">
          <Button type="submit" className="flex-1 md:flex-initial md:w-auto">
            Calculate {k401Variables[solveFor].label}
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
              {k401Variables[solveFor].label}
            </p>
            <p className="mt-2 text-4xl font-bold text-accent-primary" aria-live="polite">
              {solveFor === "returnRate"
                ? `${result.value.toFixed(2)}%`
                : solveFor === "years"
                  ? `${result.value.toFixed(1)} years`
                  : currency.format(result.value)}
            </p>
            <p className="mt-3 text-sm text-text-secondary">{result.explanation}</p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-outline/30 bg-surface-muted/60 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-text-muted">Total Contributions</p>
              <p className="mt-2 text-2xl font-semibold text-text-primary">
                {currency.format(result.totalContributions)}
              </p>
            </div>
            <div className="rounded-2xl border border-outline/30 bg-surface-muted/60 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-text-muted">Employer Match</p>
              <p className="mt-2 text-2xl font-semibold text-accent-primary">
                {currency.format(result.employerContributions)}
              </p>
            </div>
            <div className="rounded-2xl border border-outline/30 bg-surface-muted/60 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-text-muted">Investment Gains</p>
              <p className="mt-2 text-2xl font-semibold text-text-primary">
                {currency.format(result.investmentGains)}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
