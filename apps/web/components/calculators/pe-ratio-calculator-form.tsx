"use client";

import { useState, useEffect, useRef, type ChangeEvent } from "react";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Button } from "../ui/button";
import { cn } from "../../lib/utils";
import {
  solvePERatioCalculator,
  peRatioVariables,
  type PERatioVariable,
} from "../../lib/calculators/pe-ratio";
import { useKeyboardShortcuts, commonCalculatorShortcuts } from "../../hooks/use-keyboard-shortcuts";
import { useCalculationHistory } from "../../hooks/use-calculation-history";
import { KeyboardShortcutsHelp } from "../ui/keyboard-shortcuts-help";
import { CalculationHistorySidebar } from "../ui/calculation-history-sidebar";

export function PeRatioCalculatorForm({ className }: { className?: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [solveFor, setSolveFor] = useState<PERatioVariable>("peRatio");
  const [peRatio, setPeRatio] = useState(15);
  const [stockPrice, setStockPrice] = useState(150);
  const [earningsPerShare, setEarningsPerShare] = useState(10);
  const [growthRate, setGrowthRate] = useState(15);
  const [result, setResult] = useState<ReturnType<typeof solvePERatioCalculator> | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { history, saveCalculation, loadCalculation, deleteCalculation, clearHistory } = useCalculationHistory("pe-ratio");

  const shortcuts = [
    commonCalculatorShortcuts.submit(() => formRef.current?.requestSubmit()),
    commonCalculatorShortcuts.reset(handleReset),
  ];

  useKeyboardShortcuts(shortcuts);

  useEffect(() => {
    if (result) {
      saveCalculation({ peRatio, stockPrice, earningsPerShare, growthRate }, result, solveFor);
    }
  }, [result]);

  const handleNumberChange = (setter: (value: number) => void) => (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const value = Number(event.target.value);
    setter(Number.isFinite(value) ? value : 0);
  };

  function handleSolveForChange(event: ChangeEvent<HTMLSelectElement>) {
    setSolveFor(event.target.value as PERatioVariable);
    setResult(null);
    setError(null);
  }

  function handleReset() {
    setPeRatio(15);
    setStockPrice(150);
    setEarningsPerShare(10);
    setGrowthRate(15);
    setResult(null);
    setError(null);
  }

  function handleLoadCalculation(calc: any) {
    setPeRatio(calc.inputs.peRatio || 15);
    setStockPrice(calc.inputs.stockPrice || 150);
    setEarningsPerShare(calc.inputs.earningsPerShare || 10);
    setGrowthRate(calc.inputs.growthRate || 15);
    if (calc.solveFor) setSolveFor(calc.solveFor);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const inputs = {
      peRatio: solveFor !== "peRatio" ? peRatio : undefined,
      stockPrice: solveFor !== "stockPrice" ? stockPrice : undefined,
      earningsPerShare: solveFor !== "earningsPerShare" ? earningsPerShare : undefined,
    };

    const calculationResult = solvePERatioCalculator(solveFor, inputs);

    if (!calculationResult) {
      setError("Unable to calculate. Please check your inputs and try again.");
      setResult(null);
      return;
    }

    setResult(calculationResult);
  }

  const isFieldDisabled = (field: PERatioVariable) => field === solveFor;

  const actualPE = result ? (solveFor === "peRatio" ? result.value : peRatio) : peRatio;
  const earningsYield = actualPE > 0 ? (1 / actualPE) * 100 : 0;
  const peg = growthRate > 0 ? actualPE / growthRate : undefined;

  let valuation = "";
  let tone: "positive" | "neutral" | "warn" | "danger" = "neutral";

  if (result) {
    if (actualPE < 0) {
      valuation = "Negative P/E — company is unprofitable.";
      tone = "danger";
    } else if (actualPE < 15) {
      valuation = "Low P/E — potentially undervalued.";
      tone = "positive";
    } else if (actualPE <= 25) {
      valuation = "Moderate P/E — fair valuation range.";
      tone = "neutral";
    } else if (actualPE <= 40) {
      valuation = "High P/E — premium priced growth.";
      tone = "warn";
    } else {
      valuation = "Very high P/E — frothy expectations.";
      tone = "danger";
    }
  }

  return (
    <div className={cn("space-y-6", className)}>
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-text-primary">P/E Ratio Calculator</h2>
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
          {Object.entries(peRatioVariables).map(([key, meta]) => (
            <option key={key} value={key}>
              {meta.label}
            </option>
          ))}
        </select>
        <p className="mt-2 text-xs text-text-secondary">
          Fill in all other fields, and we'll calculate the {peRatioVariables[solveFor].label.toLowerCase()} for you.
        </p>
      </div>

      <form ref={formRef} onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-3">
        <div>
          <Label htmlFor="peRatio" className={isFieldDisabled("peRatio") ? "text-text-muted" : ""}>
            P/E Ratio {isFieldDisabled("peRatio") && "← Calculating this"}
          </Label>
          <Input
            id="peRatio"
            type="number"
            step={0.1}
            value={peRatio}
            onChange={handleNumberChange(setPeRatio)}
            disabled={isFieldDisabled("peRatio")}
            aria-label="Price to earnings ratio"
            aria-required={!isFieldDisabled("peRatio")}
            className={isFieldDisabled("peRatio") ? "bg-accent-primary/10 border-accent-primary/50" : ""}
          />
        </div>

        <div>
          <Label htmlFor="stockPrice" className={isFieldDisabled("stockPrice") ? "text-text-muted" : ""}>
            Stock Price ($) {isFieldDisabled("stockPrice") && "← Calculating this"}
          </Label>
          <Input
            id="stockPrice"
            type="number"
            step={0.01}
            value={stockPrice}
            onChange={handleNumberChange(setStockPrice)}
            disabled={isFieldDisabled("stockPrice")}
            aria-label="Stock price per share"
            aria-required={!isFieldDisabled("stockPrice")}
            className={isFieldDisabled("stockPrice") ? "bg-accent-primary/10 border-accent-primary/50" : ""}
          />
        </div>

        <div>
          <Label htmlFor="earningsPerShare" className={isFieldDisabled("earningsPerShare") ? "text-text-muted" : ""}>
            Earnings Per Share ($) {isFieldDisabled("earningsPerShare") && "← Calculating this"}
          </Label>
          <Input
            id="earningsPerShare"
            type="number"
            step={0.01}
            value={earningsPerShare}
            onChange={handleNumberChange(setEarningsPerShare)}
            disabled={isFieldDisabled("earningsPerShare")}
            aria-label="Earnings per share"
            aria-required={!isFieldDisabled("earningsPerShare")}
            className={isFieldDisabled("earningsPerShare") ? "bg-accent-primary/10 border-accent-primary/50" : ""}
          />
          <p className="mt-1 text-xs text-text-muted">Use TTM EPS for parity with prototype.</p>
        </div>

        <div>
          <Label htmlFor="growthRate">Expected Growth Rate (%)</Label>
          <Input
            id="growthRate"
            type="number"
            step={0.1}
            value={growthRate}
            onChange={handleNumberChange(setGrowthRate)}
            aria-label="Expected growth rate percentage"
          />
        </div>

        <div className="md:col-span-3 md:flex md:justify-end gap-2">
          <Button type="submit" className="flex-1 md:flex-initial md:w-auto">
            Calculate {peRatioVariables[solveFor].label}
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
              {peRatioVariables[solveFor].label}
            </p>
            <p className="mt-2 text-4xl font-bold text-accent-primary" aria-live="polite">
              {solveFor === "peRatio"
                ? result.value.toFixed(2)
                : `$${result.value.toFixed(2)}`}
            </p>
            <p className="mt-3 text-sm text-text-secondary">{result.explanation}</p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-outline/30 bg-surface-muted/60 p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-text-muted">P/E ratio</p>
              <p className="mt-2 text-3xl font-semibold text-text-primary">{actualPE.toFixed(2)}</p>
              <p className="mt-1 text-sm text-text-secondary">Earnings yield {earningsYield.toFixed(2)}%</p>
            </div>

            <div className="rounded-2xl border border-outline/30 bg-surface-muted/60 p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-text-muted">PEG ratio</p>
              <p className="mt-2 text-2xl font-semibold text-text-primary">
                {typeof peg === "number" ? peg.toFixed(2) : "Add growth rate"}
              </p>
              <p className="mt-1 text-sm text-text-secondary">PEG &lt; 1 ≈ undervalued • 1-2 ≈ fair • &gt; 2 ≈ overvalued</p>
            </div>

            <div className="rounded-2xl border border-outline/30 bg-surface-muted/60 p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-text-muted">Valuation read</p>
              <p
                className={cn("mt-3 text-lg font-semibold", {
                  "text-emerald-400": tone === "positive",
                  "text-text-secondary": tone === "neutral",
                  "text-amber-300": tone === "warn",
                  "text-rose-400": tone === "danger",
                })}
              >
                {valuation}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
