"use client";

import { useState, useEffect, useRef, type ChangeEvent } from "react";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Button } from "../ui/button";
import { cn } from "../../lib/utils";
import {
  solveDividendYieldCalculator,
  dividendYieldVariables,
  type DividendYieldVariable,
} from "../../lib/calculators/dividend-yield";
import { useKeyboardShortcuts, commonCalculatorShortcuts } from "../../hooks/use-keyboard-shortcuts";
import { useCalculationHistory } from "../../hooks/use-calculation-history";
import { KeyboardShortcutsHelp } from "../ui/keyboard-shortcuts-help";
import { CalculationHistorySidebar } from "../ui/calculation-history-sidebar";

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 });

export function DividendYieldCalculatorForm({ className }: { className?: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [solveFor, setSolveFor] = useState<DividendYieldVariable>("dividendYield");
  const [dividendYield, setDividendYield] = useState(3.5);
  const [annualDividend, setAnnualDividend] = useState(2.5);
  const [stockPrice, setStockPrice] = useState(100);
  const [shares, setShares] = useState(0);
  const [result, setResult] = useState<ReturnType<typeof solveDividendYieldCalculator> | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { history, saveCalculation, loadCalculation, deleteCalculation, clearHistory } = useCalculationHistory("dividend-yield");

  const shortcuts = [
    commonCalculatorShortcuts.submit(() => formRef.current?.requestSubmit()),
    commonCalculatorShortcuts.reset(handleReset),
  ];

  useKeyboardShortcuts(shortcuts);

  useEffect(() => {
    if (result) {
      saveCalculation({ dividendYield, annualDividend, stockPrice, shares }, result, solveFor);
    }
  }, [result]);

  const handleNumberChange = (setter: (value: number) => void) => (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const value = Number(event.target.value);
    setter(Number.isFinite(value) ? value : 0);
  };

  function handleSolveForChange(event: ChangeEvent<HTMLSelectElement>) {
    setSolveFor(event.target.value as DividendYieldVariable);
    setResult(null);
    setError(null);
  }

  function handleReset() {
    setDividendYield(3.5);
    setAnnualDividend(2.5);
    setStockPrice(100);
    setShares(0);
    setResult(null);
    setError(null);
  }

  function handleLoadCalculation(calc: any) {
    setDividendYield(calc.inputs.dividendYield || 3.5);
    setAnnualDividend(calc.inputs.annualDividend || 2.5);
    setStockPrice(calc.inputs.stockPrice || 100);
    setShares(calc.inputs.shares || 0);
    if (calc.solveFor) setSolveFor(calc.solveFor);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const inputs = {
      dividendYield: solveFor !== "dividendYield" ? dividendYield : undefined,
      annualDividend: solveFor !== "annualDividend" ? annualDividend : undefined,
      stockPrice: solveFor !== "stockPrice" ? stockPrice : undefined,
    };

    const calculationResult = solveDividendYieldCalculator(solveFor, inputs);

    if (!calculationResult) {
      setError("Unable to calculate. Please check your inputs and try again.");
      setResult(null);
      return;
    }

    setResult(calculationResult);
  }

  const isFieldDisabled = (field: DividendYieldVariable) => field === solveFor;

  const yieldValue = result?.value || (solveFor !== "dividendYield" ? dividendYield : 0);
  let assessment = "";
  let tone: "info" | "positive" | "warn" | "danger" = "info";

  if (result) {
    const actualYield = solveFor === "dividendYield" ? result.value : (annualDividend / stockPrice) * 100;
    if (actualYield < 2) {
      assessment = "Low yield — common for growth names.";
      tone = "info";
    } else if (actualYield < 4) {
      assessment = "Healthy yield with balanced profile.";
      tone = "positive";
    } else if (actualYield < 6) {
      assessment = "High yield — verify payout ratio.";
      tone = "warn";
    } else if (actualYield < 10) {
      assessment = "Very high yield — confirm sustainability.";
      tone = "warn";
    } else {
      assessment = "Extreme yield — potential red flag.";
      tone = "danger";
    }
  }

  const quarterlyDividend = (solveFor === "annualDividend" ? result?.value || 0 : annualDividend) / 4;
  const portfolioIncome = shares > 0 ? {
    totalInvestment: stockPrice * shares,
    annualIncome: (solveFor === "annualDividend" ? result?.value || 0 : annualDividend) * shares,
  } : null;

  return (
    <div className={cn("space-y-6", className)}>
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-text-primary">Dividend Yield Calculator</h2>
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
          {Object.entries(dividendYieldVariables).map(([key, meta]) => (
            <option key={key} value={key}>
              {meta.label}
            </option>
          ))}
        </select>
        <p className="mt-2 text-xs text-text-secondary">
          Fill in all other fields, and we'll calculate the {dividendYieldVariables[solveFor].label.toLowerCase()} for you.
        </p>
      </div>

      <form ref={formRef} onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-3">
        <div>
          <Label htmlFor="dividendYield" className={isFieldDisabled("dividendYield") ? "text-text-muted" : ""}>
            Dividend Yield (%) {isFieldDisabled("dividendYield") && "← Calculating this"}
          </Label>
          <Input
            id="dividendYield"
            type="number"
            step={0.1}
            min={0}
            value={dividendYield}
            onChange={handleNumberChange(setDividendYield)}
            disabled={isFieldDisabled("dividendYield")}
            aria-label="Dividend yield percentage"
            aria-required={!isFieldDisabled("dividendYield")}
            className={isFieldDisabled("dividendYield") ? "bg-accent-primary/10 border-accent-primary/50" : ""}
          />
        </div>

        <div>
          <Label htmlFor="annualDividend" className={isFieldDisabled("annualDividend") ? "text-text-muted" : ""}>
            Annual Dividend ($) {isFieldDisabled("annualDividend") && "← Calculating this"}
          </Label>
          <Input
            id="annualDividend"
            type="number"
            step={0.01}
            min={0}
            value={annualDividend}
            onChange={handleNumberChange(setAnnualDividend)}
            disabled={isFieldDisabled("annualDividend")}
            aria-label="Annual dividend per share"
            aria-required={!isFieldDisabled("annualDividend")}
            className={isFieldDisabled("annualDividend") ? "bg-accent-primary/10 border-accent-primary/50" : ""}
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
            min={0}
            value={stockPrice}
            onChange={handleNumberChange(setStockPrice)}
            disabled={isFieldDisabled("stockPrice")}
            aria-label="Stock price per share"
            aria-required={!isFieldDisabled("stockPrice")}
            className={isFieldDisabled("stockPrice") ? "bg-accent-primary/10 border-accent-primary/50" : ""}
          />
        </div>

        <div>
          <Label htmlFor="shares">Number of Shares (optional)</Label>
          <Input
            id="shares"
            type="number"
            step={1}
            min={0}
            value={shares}
            onChange={handleNumberChange(setShares)}
            aria-label="Number of shares owned"
          />
        </div>

        <div className="md:col-span-3 md:flex md:justify-end gap-2">
          <Button type="submit" className="flex-1 md:flex-initial md:w-auto">
            Calculate {dividendYieldVariables[solveFor].label}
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
              {dividendYieldVariables[solveFor].label}
            </p>
            <p className="mt-2 text-4xl font-bold text-accent-primary" aria-live="polite">
              {solveFor === "dividendYield"
                ? `${result.value.toFixed(2)}%`
                : currency.format(result.value)}
            </p>
            <p className="mt-3 text-sm text-text-secondary">{result.explanation}</p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-outline/30 bg-surface-muted/60 p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-text-muted">Dividend yield</p>
              <p className="mt-2 text-3xl font-semibold text-text-primary">
                {solveFor === "dividendYield" ? `${result.value.toFixed(2)}%` : `${dividendYield.toFixed(2)}%`}
              </p>
              <p className="mt-1 text-sm text-text-secondary">
                {currency.format(solveFor === "annualDividend" ? result.value : annualDividend)} annual • {currency.format(quarterlyDividend)} quarterly
              </p>
            </div>

            {portfolioIncome ? (
              <div className="rounded-2xl border border-outline/30 bg-surface-muted/60 p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.35em] text-text-muted">Portfolio income</p>
                <p className="mt-2 text-lg font-semibold text-text-primary">Annual {currency.format(portfolioIncome.annualIncome)}</p>
                <p className="mt-1 text-sm text-text-secondary">Monthly {currency.format(portfolioIncome.annualIncome / 12)} on {currency.format(portfolioIncome.totalInvestment)}</p>
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-outline/30 bg-surface-muted/30 p-5 text-sm text-text-secondary">
                Add share count to see portfolio income callouts.
              </div>
            )}

            <div className="rounded-2xl border border-outline/30 bg-surface-muted/60 p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-text-muted">Assessment</p>
              <p
                className={cn("mt-3 text-lg font-semibold", {
                  "text-sky-400": tone === "info",
                  "text-emerald-400": tone === "positive",
                  "text-amber-300": tone === "warn",
                  "text-rose-400": tone === "danger",
                })}
              >
                {assessment}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
