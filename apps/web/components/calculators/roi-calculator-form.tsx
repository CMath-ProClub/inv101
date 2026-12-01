"use client";

import { useState, useEffect, useRef, type ChangeEvent } from "react";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Button } from "../ui/button";
import { cn } from "../../lib/utils";
import {
  solveROICalculator,
  roiVariables,
  type ROIVariable,
} from "../../lib/calculators/roi";
import { useKeyboardShortcuts, commonCalculatorShortcuts } from "../../hooks/use-keyboard-shortcuts";
import { useCalculationHistory } from "../../hooks/use-calculation-history";
import { KeyboardShortcutsHelp } from "../ui/keyboard-shortcuts-help";
import { CalculationHistorySidebar } from "../ui/calculation-history-sidebar";

export function RoiCalculatorForm({ className }: { className?: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [solveFor, setSolveFor] = useState<ROIVariable>("roi");
  const [roi, setRoi] = useState(25);
  const [initialInvestment, setInitialInvestment] = useState(10000);
  const [finalValue, setFinalValue] = useState(12500);
  const [gain, setGain] = useState(2500);
  const [years, setYears] = useState(3);
  const [result, setResult] = useState<ReturnType<typeof solveROICalculator> | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { history, saveCalculation, loadCalculation, deleteCalculation, clearHistory } = useCalculationHistory("roi");

  const shortcuts = [
    commonCalculatorShortcuts.submit(() => formRef.current?.requestSubmit()),
    commonCalculatorShortcuts.reset(handleReset),
  ];

  useKeyboardShortcuts(shortcuts);

  useEffect(() => {
    if (result) {
      saveCalculation({ roi, initialInvestment, finalValue, gain, years }, result, solveFor);
    }
  }, [result]);

  const handleNumberChange = (setter: (value: number) => void) => (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const value = Number(event.target.value);
    setter(Number.isFinite(value) ? value : 0);
  };

  function handleSolveForChange(event: ChangeEvent<HTMLSelectElement>) {
    setSolveFor(event.target.value as ROIVariable);
    setResult(null);
    setError(null);
  }

  function handleReset() {
    setRoi(25);
    setInitialInvestment(10000);
    setFinalValue(12500);
    setGain(2500);
    setYears(3);
    setResult(null);
    setError(null);
  }

  function handleLoadCalculation(calc: any) {
    setRoi(calc.inputs.roi || 25);
    setInitialInvestment(calc.inputs.initialInvestment || 10000);
    setFinalValue(calc.inputs.finalValue || 12500);
    setGain(calc.inputs.gain || 2500);
    setYears(calc.inputs.years || 3);
    if (calc.solveFor) setSolveFor(calc.solveFor);
  }

  function formatCurrency(value: number) {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
  }

  function formatPercent(value: number) {
    return `${value.toFixed(2)}%`;
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const inputs = {
      roi: solveFor !== "roi" ? roi : undefined,
      initialInvestment: solveFor !== "initialInvestment" ? initialInvestment : undefined,
      finalValue: solveFor !== "finalValue" ? finalValue : undefined,
      gain: solveFor !== "gain" ? gain : undefined,
    };

    const calculationResult = solveROICalculator(solveFor, inputs);

    if (!calculationResult) {
      setError("Unable to calculate. Please check your inputs and try again.");
      setResult(null);
      return;
    }

    setResult(calculationResult);
  }

  const isFieldDisabled = (field: ROIVariable) => field === solveFor;

  const annualizedROI = result && years > 0 && initialInvestment > 0 && finalValue > 0
    ? (Math.pow(finalValue / initialInvestment, 1 / years) - 1) * 100
    : null;

  return (
    <div className={cn("space-y-6", className)}>
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-text-primary">ROI Calculator</h2>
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
          {Object.entries(roiVariables).map(([key, meta]) => (
            <option key={key} value={key}>
              {meta.label}
            </option>
          ))}
        </select>
        <p className="mt-2 text-xs text-text-secondary">
          Fill in all other fields, and we'll calculate the {roiVariables[solveFor].label.toLowerCase()} for you.
        </p>
      </div>

      <form ref={formRef} onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-3">
        <div>
          <Label htmlFor="roi" className={isFieldDisabled("roi") ? "text-text-muted" : ""}>
            ROI (%) {isFieldDisabled("roi") && "← Calculating this"}
          </Label>
          <Input
            id="roi"
            type="number"
            min={-100}
            step={0.1}
            value={roi}
            onChange={handleNumberChange(setRoi)}
            disabled={isFieldDisabled("roi")}
            aria-label="Return on investment percentage"
            aria-required={!isFieldDisabled("roi")}
            className={isFieldDisabled("roi") ? "bg-accent-primary/10 border-accent-primary/50" : ""}
          />
        </div>

        <div>
          <Label htmlFor="initialInvestment" className={isFieldDisabled("initialInvestment") ? "text-text-muted" : ""}>
            Initial Investment ($) {isFieldDisabled("initialInvestment") && "← Calculating this"}
          </Label>
          <Input
            id="initialInvestment"
            type="number"
            min={0}
            step={100}
            value={initialInvestment}
            onChange={handleNumberChange(setInitialInvestment)}
            disabled={isFieldDisabled("initialInvestment")}
            aria-label="Initial investment amount"
            aria-required={!isFieldDisabled("initialInvestment")}
            className={isFieldDisabled("initialInvestment") ? "bg-accent-primary/10 border-accent-primary/50" : ""}
          />
        </div>

        <div>
          <Label htmlFor="finalValue" className={isFieldDisabled("finalValue") ? "text-text-muted" : ""}>
            Final Value ($) {isFieldDisabled("finalValue") && "← Calculating this"}
          </Label>
          <Input
            id="finalValue"
            type="number"
            min={0}
            step={100}
            value={finalValue}
            onChange={handleNumberChange(setFinalValue)}
            disabled={isFieldDisabled("finalValue")}
            aria-label="Final value amount"
            aria-required={!isFieldDisabled("finalValue")}
            className={isFieldDisabled("finalValue") ? "bg-accent-primary/10 border-accent-primary/50" : ""}
          />
        </div>

        <div>
          <Label htmlFor="gain" className={isFieldDisabled("gain") ? "text-text-muted" : ""}>
            Gain/Loss ($) {isFieldDisabled("gain") && "← Calculating this"}
          </Label>
          <Input
            id="gain"
            type="number"
            step={100}
            value={gain}
            onChange={handleNumberChange(setGain)}
            disabled={isFieldDisabled("gain")}
            aria-label="Gain or loss amount"
            aria-required={!isFieldDisabled("gain")}
            className={isFieldDisabled("gain") ? "bg-accent-primary/10 border-accent-primary/50" : ""}
          />
        </div>

        <div>
          <Label htmlFor="years">Holding Period (years)</Label>
          <Input
            id="years"
            type="number"
            min={0}
            step={0.25}
            value={years}
            onChange={handleNumberChange(setYears)}
            aria-label="Holding period in years"
          />
          <p className="mt-1 text-xs text-text-muted">Optional. Provide to see annualized ROI.</p>
        </div>

        <div className="md:self-end flex gap-2">
          <Button type="submit" className="flex-1">
            Calculate {roiVariables[solveFor].label}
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
              {roiVariables[solveFor].label}
            </p>
            <p className="mt-2 text-4xl font-bold text-accent-primary" aria-live="polite">
              {solveFor === "roi"
                ? formatPercent(result.value)
                : formatCurrency(result.value)}
            </p>
            <p className="mt-3 text-sm text-text-secondary">{result.explanation}</p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-outline/30 bg-surface-muted/60 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-text-muted">Total gain / loss</p>
              <p className={cn(
                "mt-2 text-2xl font-semibold",
                result.gain >= 0 ? "text-text-primary" : "text-accent-secondary",
              )}>
                {formatCurrency(result.gain)}
              </p>
            </div>
            <div className="rounded-2xl border border-outline/30 bg-surface-muted/60 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-text-muted">ROI</p>
              <p className="mt-2 text-2xl font-semibold text-accent-primary">{formatPercent(result.roi)}</p>
            </div>
            <div className="rounded-2xl border border-outline/30 bg-surface-muted/60 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-text-muted">Annualized ROI</p>
              <p className="mt-2 text-2xl font-semibold text-text-primary">
                {annualizedROI ? formatPercent(annualizedROI) : "--"}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}