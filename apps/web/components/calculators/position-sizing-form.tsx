"use client";

import { useState, useEffect, useRef, type ChangeEvent } from "react";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Button } from "../ui/button";
import { cn } from "../../lib/utils";
import {
  solvePositionSizing,
  positionSizingVariables,
  type PositionSizingVariable,
} from "../../lib/calculators/position-sizing";
import { useKeyboardShortcuts, commonCalculatorShortcuts } from "../../hooks/use-keyboard-shortcuts";
import { useCalculationHistory } from "../../hooks/use-calculation-history";
import { KeyboardShortcutsHelp } from "../ui/keyboard-shortcuts-help";
import { CalculationHistorySidebar } from "../ui/calculation-history-sidebar";

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 });

export function PositionSizingForm({ className }: { className?: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [solveFor, setSolveFor] = useState<PositionSizingVariable>("positionSize");
  const [positionSize, setPositionSize] = useState(5000);
  const [accountSize, setAccountSize] = useState(100000);
  const [riskPercent, setRiskPercent] = useState(2);
  const [stopLossPercent, setStopLossPercent] = useState(5);
  const [result, setResult] = useState<ReturnType<typeof solvePositionSizing> | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { history, saveCalculation, loadCalculation, deleteCalculation, clearHistory } = useCalculationHistory("position-sizing");

  const shortcuts = [
    commonCalculatorShortcuts.submit(() => formRef.current?.requestSubmit()),
    commonCalculatorShortcuts.reset(handleReset),
  ];

  useKeyboardShortcuts(shortcuts);

  useEffect(() => {
    if (result) {
      saveCalculation({ positionSize, accountSize, riskPercent, stopLossPercent }, result, solveFor);
    }
  }, [result]);

  const handleNumberChange = (setter: (value: number) => void) => (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const value = Number(event.target.value);
    setter(Number.isFinite(value) ? value : 0);
  };

  function handleSolveForChange(event: ChangeEvent<HTMLSelectElement>) {
    setSolveFor(event.target.value as PositionSizingVariable);
    setResult(null);
    setError(null);
  }

  function handleReset() {
    setPositionSize(5000);
    setAccountSize(100000);
    setRiskPercent(2);
    setStopLossPercent(5);
    setResult(null);
    setError(null);
  }

  function handleLoadCalculation(calc: any) {
    setPositionSize(calc.inputs.positionSize || 5000);
    setAccountSize(calc.inputs.accountSize || 100000);
    setRiskPercent(calc.inputs.riskPercent || 2);
    setStopLossPercent(calc.inputs.stopLossPercent || 5);
    if (calc.solveFor) setSolveFor(calc.solveFor);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const inputs = {
      positionSize: solveFor !== "positionSize" ? positionSize : undefined,
      accountSize: solveFor !== "accountSize" ? accountSize : undefined,
      riskPercent: solveFor !== "riskPercent" ? riskPercent : undefined,
      stopLossPercent: solveFor !== "stopLossPercent" ? stopLossPercent : undefined,
    };

    const calculationResult = solvePositionSizing(solveFor, inputs);

    if (!calculationResult) {
      setError("Unable to calculate. Please check your inputs and try again.");
      setResult(null);
      return;
    }

    setResult(calculationResult);
  }

  const isFieldDisabled = (field: PositionSizingVariable) => field === solveFor;

  return (
    <div className={cn("space-y-6", className)}>
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-text-primary">Position Sizing Calculator</h2>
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
          {Object.entries(positionSizingVariables).map(([key, meta]) => (
            <option key={key} value={key}>
              {meta.label}
            </option>
          ))}
        </select>
        <p className="mt-2 text-xs text-text-secondary">
          Fill in all other fields, and we'll calculate the {positionSizingVariables[solveFor].label.toLowerCase()} for you.
        </p>
      </div>

      <form ref={formRef} onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
        <div>
          <Label htmlFor="positionSize" className={isFieldDisabled("positionSize") ? "text-text-muted" : ""}>
            Position Size ($) {isFieldDisabled("positionSize") && "← Calculating this"}
          </Label>
          <Input
            id="positionSize"
            type="number"
            step={100}
            min={0}
            value={positionSize}
            onChange={handleNumberChange(setPositionSize)}
            disabled={isFieldDisabled("positionSize")}
            aria-label="Position size in dollars"
            aria-required={!isFieldDisabled("positionSize")}
            className={isFieldDisabled("positionSize") ? "bg-accent-primary/10 border-accent-primary/50" : ""}
          />
          <p className="mt-1 text-xs text-text-muted">Dollar amount to invest in this trade</p>
        </div>

        <div>
          <Label htmlFor="accountSize" className={isFieldDisabled("accountSize") ? "text-text-muted" : ""}>
            Account Size ($) {isFieldDisabled("accountSize") && "← Calculating this"}
          </Label>
          <Input
            id="accountSize"
            type="number"
            step={1000}
            min={0}
            value={accountSize}
            onChange={handleNumberChange(setAccountSize)}
            disabled={isFieldDisabled("accountSize")}
            aria-label="Total account size"
            aria-required={!isFieldDisabled("accountSize")}
            className={isFieldDisabled("accountSize") ? "bg-accent-primary/10 border-accent-primary/50" : ""}
          />
          <p className="mt-1 text-xs text-text-muted">Total value of your trading account</p>
        </div>

        <div>
          <Label htmlFor="riskPercent" className={isFieldDisabled("riskPercent") ? "text-text-muted" : ""}>
            Risk Percentage (%) {isFieldDisabled("riskPercent") && "← Calculating this"}
          </Label>
          <Input
            id="riskPercent"
            type="number"
            step={0.1}
            min={0}
            max={100}
            value={riskPercent}
            onChange={handleNumberChange(setRiskPercent)}
            disabled={isFieldDisabled("riskPercent")}
            aria-label="Risk percentage"
            aria-required={!isFieldDisabled("riskPercent")}
            className={isFieldDisabled("riskPercent") ? "bg-accent-primary/10 border-accent-primary/50" : ""}
          />
          <p className="mt-1 text-xs text-text-muted">Percentage of account to risk on this trade</p>
        </div>

        <div>
          <Label htmlFor="stopLossPercent" className={isFieldDisabled("stopLossPercent") ? "text-text-muted" : ""}>
            Stop Loss (%) {isFieldDisabled("stopLossPercent") && "← Calculating this"}
          </Label>
          <Input
            id="stopLossPercent"
            type="number"
            step={0.1}
            min={0}
            max={100}
            value={stopLossPercent}
            onChange={handleNumberChange(setStopLossPercent)}
            disabled={isFieldDisabled("stopLossPercent")}
            aria-label="Stop loss percentage"
            aria-required={!isFieldDisabled("stopLossPercent")}
            className={isFieldDisabled("stopLossPercent") ? "bg-accent-primary/10 border-accent-primary/50" : ""}
          />
          <p className="mt-1 text-xs text-text-muted">How far below entry to place stop loss</p>
        </div>

        <div className="md:col-span-2 md:flex md:justify-end gap-2">
          <Button type="submit" className="flex-1 md:flex-initial md:w-auto">
            Calculate {positionSizingVariables[solveFor].label}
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
              {positionSizingVariables[solveFor].label}
            </p>
            <p className="mt-2 text-4xl font-bold text-accent-primary" aria-live="polite">
              {solveFor === "riskPercent" || solveFor === "stopLossPercent"
                ? `${result.value.toFixed(2)}%`
                : currency.format(result.value)}
            </p>
            <p className="mt-3 text-sm text-text-secondary">{result.explanation}</p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-outline/30 bg-surface-muted/60 p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-text-muted">Dollar risk</p>
              <p className="mt-2 text-2xl font-semibold text-rose-400">
                {currency.format(result.dollarRisk)}
              </p>
              <p className="mt-1 text-xs text-text-muted">Amount you're risking on this trade</p>
            </div>

            <div className="rounded-2xl border border-outline/30 bg-surface-muted/60 p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-text-muted">Position size</p>
              <p className="mt-2 text-2xl font-semibold text-text-primary">
                {currency.format(solveFor === "positionSize" ? result.value : positionSize)}
              </p>
              <p className="mt-1 text-xs text-text-muted">Total investment amount</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}