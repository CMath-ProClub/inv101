"use client";

import { useState, useEffect, useRef, type ChangeEvent } from "react";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Button } from "../ui/button";
import { cn } from "../../lib/utils";
import {
  solveVaR,
  varVariables,
  type VaRVariable,
} from "../../lib/calculators/value-at-risk";
import { useKeyboardShortcuts, commonCalculatorShortcuts } from "../../hooks/use-keyboard-shortcuts";
import { useCalculationHistory } from "../../hooks/use-calculation-history";
import { KeyboardShortcutsHelp } from "../ui/keyboard-shortcuts-help";
import { CalculationHistorySidebar } from "../ui/calculation-history-sidebar";

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 });

export function VarCalculatorForm({ className }: { className?: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [solveFor, setSolveFor] = useState<VaRVariable>("valueAtRisk");
  const [valueAtRisk, setValueAtRisk] = useState(10000);
  const [portfolioValue, setPortfolioValue] = useState(100000);
  const [volatility, setVolatility] = useState(15);
  const [confidenceLevel, setConfidenceLevel] = useState(95);
  const [timeHorizon, setTimeHorizon] = useState(1);
  const [result, setResult] = useState<ReturnType<typeof solveVaR> | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { history, saveCalculation, loadCalculation, deleteCalculation, clearHistory } = useCalculationHistory("value-at-risk");

  const shortcuts = [
    commonCalculatorShortcuts.submit(() => formRef.current?.requestSubmit()),
    commonCalculatorShortcuts.reset(handleReset),
  ];

  useKeyboardShortcuts(shortcuts);

  useEffect(() => {
    if (result) {
      saveCalculation({ valueAtRisk, portfolioValue, volatility, confidenceLevel, timeHorizon }, result, solveFor);
    }
  }, [result]);

  const handleNumberChange = (setter: (value: number) => void) => (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const value = Number(event.target.value);
    setter(Number.isFinite(value) ? value : 0);
  };

  function handleSolveForChange(event: ChangeEvent<HTMLSelectElement>) {
    setSolveFor(event.target.value as VaRVariable);
    setResult(null);
    setError(null);
  }

  function handleReset() {
    setValueAtRisk(10000);
    setPortfolioValue(100000);
    setVolatility(15);
    setConfidenceLevel(95);
    setTimeHorizon(1);
    setResult(null);
    setError(null);
  }

  function handleLoadCalculation(calc: any) {
    setValueAtRisk(calc.inputs.valueAtRisk || 10000);
    setPortfolioValue(calc.inputs.portfolioValue || 100000);
    setVolatility(calc.inputs.volatility || 15);
    setConfidenceLevel(calc.inputs.confidenceLevel || 95);
    setTimeHorizon(calc.inputs.timeHorizon || 1);
    if (calc.solveFor) setSolveFor(calc.solveFor);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const inputs = {
      valueAtRisk: solveFor !== "valueAtRisk" ? valueAtRisk : undefined,
      portfolioValue: solveFor !== "portfolioValue" ? portfolioValue : undefined,
      volatility: solveFor !== "volatility" ? volatility : undefined,
      confidenceLevel,
      timeHorizon,
    };

    const calculationResult = solveVaR(solveFor, inputs);

    if (!calculationResult) {
      setError("Unable to calculate. Please check your inputs and try again.");
      setResult(null);
      return;
    }

    setResult(calculationResult);
  }

  const isFieldDisabled = (field: VaRVariable) => field === solveFor;

  return (
    <div className={cn("space-y-6", className)}>
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-text-primary">Value at Risk (VaR) Calculator</h2>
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
          {Object.entries(varVariables).map(([key, meta]) => (
            <option key={key} value={key}>
              {meta.label}
            </option>
          ))}
        </select>
        <p className="mt-2 text-xs text-text-secondary">
          Fill in all other fields, and we'll calculate the {varVariables[solveFor].label.toLowerCase()} for you.
        </p>
      </div>

      <form ref={formRef} onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-3">
        <div>
          <Label htmlFor="valueAtRisk" className={isFieldDisabled("valueAtRisk") ? "text-text-muted" : ""}>
            Value at Risk ($) {isFieldDisabled("valueAtRisk") && "← Calculating this"}
          </Label>
          <Input
            id="valueAtRisk"
            type="number"
            step={100}
            min={0}
            value={valueAtRisk}
            onChange={handleNumberChange(setValueAtRisk)}
            disabled={isFieldDisabled("valueAtRisk")}
            aria-label="Value at risk amount"
            aria-required={!isFieldDisabled("valueAtRisk")}
            className={isFieldDisabled("valueAtRisk") ? "bg-accent-primary/10 border-accent-primary/50" : ""}
          />
        </div>

        <div>
          <Label htmlFor="portfolioValue" className={isFieldDisabled("portfolioValue") ? "text-text-muted" : ""}>
            Portfolio Value ($) {isFieldDisabled("portfolioValue") && "← Calculating this"}
          </Label>
          <Input
            id="portfolioValue"
            type="number"
            step={1000}
            min={0}
            value={portfolioValue}
            onChange={handleNumberChange(setPortfolioValue)}
            disabled={isFieldDisabled("portfolioValue")}
            aria-label="Portfolio value"
            aria-required={!isFieldDisabled("portfolioValue")}
            className={isFieldDisabled("portfolioValue") ? "bg-accent-primary/10 border-accent-primary/50" : ""}
          />
        </div>

        <div>
          <Label htmlFor="volatility" className={isFieldDisabled("volatility") ? "text-text-muted" : ""}>
            Volatility (%) {isFieldDisabled("volatility") && "← Calculating this"}
          </Label>
          <Input
            id="volatility"
            type="number"
            step={0.1}
            min={0}
            value={volatility}
            onChange={handleNumberChange(setVolatility)}
            disabled={isFieldDisabled("volatility")}
            aria-label="Volatility percentage"
            aria-required={!isFieldDisabled("volatility")}
            className={isFieldDisabled("volatility") ? "bg-accent-primary/10 border-accent-primary/50" : ""}
          />
        </div>

        <div>
          <Label htmlFor="confidenceLevel">Confidence Level (%)</Label>
          <Input
            id="confidenceLevel"
            type="number"
            step={1}
            min={0}
            max={100}
            value={confidenceLevel}
            onChange={handleNumberChange(setConfidenceLevel)}
            aria-label="Confidence level percentage"
          />
        </div>

        <div>
          <Label htmlFor="timeHorizon">Time Horizon (days)</Label>
          <Input
            id="timeHorizon"
            type="number"
            step={1}
            min={1}
            value={timeHorizon}
            onChange={handleNumberChange(setTimeHorizon)}
            aria-label="Time horizon in days"
          />
        </div>

        <div className="md:self-end flex gap-2">
          <Button type="submit" className="flex-1">
            Calculate {varVariables[solveFor].label}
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
              {varVariables[solveFor].label}
            </p>
            <p className="mt-2 text-4xl font-bold text-accent-primary" aria-live="polite">
              {solveFor === "volatility"
                ? `${result.value.toFixed(2)}%`
                : currency.format(result.value)}
            </p>
            <p className="mt-3 text-sm text-text-secondary">{result.explanation}</p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-outline/30 bg-surface-muted/60 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-text-muted">Value at Risk</p>
              <p className="mt-2 text-2xl font-semibold text-rose-400">
                {currency.format(result.valueAtRisk)}
              </p>
            </div>
            <div className="rounded-2xl border border-outline/30 bg-surface-muted/60 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-text-muted">Portfolio Value</p>
              <p className="mt-2 text-2xl font-semibold text-text-primary">
                {currency.format(result.portfolioValue)}
              </p>
            </div>
            <div className="rounded-2xl border border-outline/30 bg-surface-muted/60 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-text-muted">Risk %</p>
              <p className="mt-2 text-2xl font-semibold text-text-primary">
                {result.riskPercent.toFixed(2)}%
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}