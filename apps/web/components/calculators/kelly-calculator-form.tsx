"use client";

import { useState, useEffect, useRef, type ChangeEvent } from "react";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Button } from "../ui/button";
import { cn } from "../../lib/utils";
import {
  solveKellyCriterion,
  kellyVariables,
  type KellyVariable,
} from "../../lib/calculators/kelly-criterion";
import { useKeyboardShortcuts, commonCalculatorShortcuts } from "../../hooks/use-keyboard-shortcuts";
import { useCalculationHistory } from "../../hooks/use-calculation-history";
import { KeyboardShortcutsHelp } from "../ui/keyboard-shortcuts-help";
import { CalculationHistorySidebar } from "../ui/calculation-history-sidebar";

export function KellyCalculatorForm({ className }: { className?: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [solveFor, setSolveFor] = useState<KellyVariable>("kellyPercent");
  const [kellyPercent, setKellyPercent] = useState(10);
  const [winProbability, setWinProbability] = useState(55);
  const [winLossRatio, setWinLossRatio] = useState(2);
  const [result, setResult] = useState<ReturnType<typeof solveKellyCriterion> | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { history, saveCalculation, loadCalculation, deleteCalculation, clearHistory } = useCalculationHistory("kelly-criterion");

  const shortcuts = [
    commonCalculatorShortcuts.submit(() => formRef.current?.requestSubmit()),
    commonCalculatorShortcuts.reset(handleReset),
  ];

  useKeyboardShortcuts(shortcuts);

  useEffect(() => {
    if (result) {
      saveCalculation({ kellyPercent, winProbability, winLossRatio }, result, solveFor);
    }
  }, [result]);

  const handleNumberChange = (setter: (value: number) => void) => (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const value = Number(event.target.value);
    setter(Number.isFinite(value) ? value : 0);
  };

  function handleSolveForChange(event: ChangeEvent<HTMLSelectElement>) {
    setSolveFor(event.target.value as KellyVariable);
    setResult(null);
    setError(null);
  }

  function handleReset() {
    setKellyPercent(10);
    setWinProbability(55);
    setWinLossRatio(2);
    setResult(null);
    setError(null);
  }

  function handleLoadCalculation(calc: any) {
    setKellyPercent(calc.inputs.kellyPercent || 10);
    setWinProbability(calc.inputs.winProbability || 55);
    setWinLossRatio(calc.inputs.winLossRatio || 2);
    if (calc.solveFor) setSolveFor(calc.solveFor);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const inputs = {
      kellyPercent: solveFor !== "kellyPercent" ? kellyPercent : undefined,
      winProbability: solveFor !== "winProbability" ? winProbability : undefined,
      winLossRatio: solveFor !== "winLossRatio" ? winLossRatio : undefined,
    };

    const calculationResult = solveKellyCriterion(solveFor, inputs);

    if (!calculationResult) {
      setError("Unable to calculate. Please check your inputs and try again.");
      setResult(null);
      return;
    }

    setResult(calculationResult);
  }

  const isFieldDisabled = (field: KellyVariable) => field === solveFor;

  return (
    <div className={cn("space-y-6", className)}>
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-text-primary">Kelly Criterion Calculator</h2>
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
          {Object.entries(kellyVariables).map(([key, meta]) => (
            <option key={key} value={key}>
              {meta.label}
            </option>
          ))}
        </select>
        <p className="mt-2 text-xs text-text-secondary">
          Fill in all other fields, and we'll calculate the {kellyVariables[solveFor].label.toLowerCase()} for you.
        </p>
      </div>

      <form ref={formRef} onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-3">
        <div>
          <Label htmlFor="kellyPercent" className={isFieldDisabled("kellyPercent") ? "text-text-muted" : ""}>
            Kelly % {isFieldDisabled("kellyPercent") && "← Calculating this"}
          </Label>
          <Input
            id="kellyPercent"
            type="number"
            step={0.1}
            value={kellyPercent}
            onChange={handleNumberChange(setKellyPercent)}
            disabled={isFieldDisabled("kellyPercent")}
            aria-label="Kelly criterion percentage"
            aria-required={!isFieldDisabled("kellyPercent")}
            className={isFieldDisabled("kellyPercent") ? "bg-accent-primary/10 border-accent-primary/50" : ""}
          />
        </div>

        <div>
          <Label htmlFor="winProbability" className={isFieldDisabled("winProbability") ? "text-text-muted" : ""}>
            Win Probability (%) {isFieldDisabled("winProbability") && "← Calculating this"}
          </Label>
          <Input
            id="winProbability"
            type="number"
            step={0.1}
            min={0}
            max={100}
            value={winProbability}
            onChange={handleNumberChange(setWinProbability)}
            disabled={isFieldDisabled("winProbability")}
            aria-label="Win probability percentage"
            aria-required={!isFieldDisabled("winProbability")}
            className={isFieldDisabled("winProbability") ? "bg-accent-primary/10 border-accent-primary/50" : ""}
          />
        </div>

        <div>
          <Label htmlFor="winLossRatio" className={isFieldDisabled("winLossRatio") ? "text-text-muted" : ""}>
            Win/Loss Ratio {isFieldDisabled("winLossRatio") && "← Calculating this"}
          </Label>
          <Input
            id="winLossRatio"
            type="number"
            step={0.1}
            min={0}
            value={winLossRatio}
            onChange={handleNumberChange(setWinLossRatio)}
            disabled={isFieldDisabled("winLossRatio")}
            aria-label="Win to loss ratio"
            aria-required={!isFieldDisabled("winLossRatio")}
            className={isFieldDisabled("winLossRatio") ? "bg-accent-primary/10 border-accent-primary/50" : ""}
          />
        </div>

        <div className="md:col-span-3 md:flex md:justify-end gap-2">
          <Button type="submit" className="flex-1 md:flex-initial md:w-auto">
            Calculate {kellyVariables[solveFor].label}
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
              {kellyVariables[solveFor].label}
            </p>
            <p className="mt-2 text-4xl font-bold text-accent-primary" aria-live="polite">
              {solveFor === "kellyPercent"
                ? `${result.value.toFixed(2)}%`
                : solveFor === "winProbability"
                  ? `${result.value.toFixed(2)}%`
                  : result.value.toFixed(2)}
            </p>
            <p className="mt-3 text-sm text-text-secondary">{result.explanation}</p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-outline/30 bg-surface-muted/60 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-text-muted">Kelly %</p>
              <p className="mt-2 text-2xl font-semibold text-accent-primary">
                {result.kellyPercent.toFixed(2)}%
              </p>
            </div>
            <div className="rounded-2xl border border-outline/30 bg-surface-muted/60 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-text-muted">Half Kelly</p>
              <p className="mt-2 text-2xl font-semibold text-text-primary">
                {result.halfKelly.toFixed(2)}%
              </p>
              <p className="mt-1 text-xs text-text-muted">Conservative approach</p>
            </div>
            <div className="rounded-2xl border border-outline/30 bg-surface-muted/60 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-text-muted">Quarter Kelly</p>
              <p className="mt-2 text-2xl font-semibold text-text-primary">
                {result.quarterKelly.toFixed(2)}%
              </p>
              <p className="mt-1 text-xs text-text-muted">Very conservative</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}