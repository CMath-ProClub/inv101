"use client";

import { useState, useEffect, useRef, type ChangeEvent } from "react";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Button } from "../ui/button";
import { cn } from "../../lib/utils";
import {
  solveNetProfitTax,
  netProfitVariables,
  type NetProfitVariable,
} from "../../lib/calculators/net-profit";
import { useKeyboardShortcuts, commonCalculatorShortcuts } from "../../hooks/use-keyboard-shortcuts";
import { useCalculationHistory } from "../../hooks/use-calculation-history";
import { KeyboardShortcutsHelp } from "../ui/keyboard-shortcuts-help";
import { CalculationHistorySidebar } from "../ui/calculation-history-sidebar";

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 });

export function NetProfitTaxForm({ className }: { className?: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [solveFor, setSolveFor] = useState<NetProfitVariable>("netProfit");
  const [netProfit, setNetProfit] = useState(50000);
  const [revenue, setRevenue] = useState(200000);
  const [expenses, setExpenses] = useState(120000);
  const [taxRate, setTaxRate] = useState(21);
  const [grossProfit, setGrossProfit] = useState(80000);
  const [result, setResult] = useState<ReturnType<typeof solveNetProfitTax> | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { history, saveCalculation, loadCalculation, deleteCalculation, clearHistory } = useCalculationHistory("net-profit-tax");

  const shortcuts = [
    commonCalculatorShortcuts.submit(() => formRef.current?.requestSubmit()),
    commonCalculatorShortcuts.reset(handleReset),
  ];

  useKeyboardShortcuts(shortcuts);

  useEffect(() => {
    if (result) {
      saveCalculation({ netProfit, revenue, expenses, taxRate, grossProfit }, result, solveFor);
    }
  }, [result]);

  const handleNumberChange = (setter: (value: number) => void) => (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const value = Number(event.target.value);
    setter(Number.isFinite(value) ? value : 0);
  };

  function handleSolveForChange(event: ChangeEvent<HTMLSelectElement>) {
    setSolveFor(event.target.value as NetProfitVariable);
    setResult(null);
    setError(null);
  }

  function handleReset() {
    setNetProfit(50000);
    setRevenue(200000);
    setExpenses(120000);
    setTaxRate(21);
    setGrossProfit(80000);
    setResult(null);
    setError(null);
  }

  function handleLoadCalculation(calc: any) {
    setNetProfit(calc.inputs.netProfit || 50000);
    setRevenue(calc.inputs.revenue || 200000);
    setExpenses(calc.inputs.expenses || 120000);
    setTaxRate(calc.inputs.taxRate || 21);
    setGrossProfit(calc.inputs.grossProfit || 80000);
    if (calc.solveFor) setSolveFor(calc.solveFor);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const inputs = {
      netProfit: solveFor !== "netProfit" ? netProfit : undefined,
      revenue: solveFor !== "revenue" ? revenue : undefined,
      expenses: solveFor !== "expenses" ? expenses : undefined,
      taxRate: solveFor !== "taxRate" ? taxRate : undefined,
      grossProfit: solveFor !== "grossProfit" ? grossProfit : undefined,
    };

    const calculationResult = solveNetProfitTax(solveFor, inputs);

    if (!calculationResult) {
      setError("Unable to calculate. Please check your inputs and try again.");
      setResult(null);
      return;
    }

    setResult(calculationResult);
  }

  const isFieldDisabled = (field: NetProfitVariable) => field === solveFor;

  return (
    <div className={cn("space-y-6", className)}>
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-text-primary">Net Profit & Tax Calculator</h2>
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
          {Object.entries(netProfitVariables).map(([key, meta]) => (
            <option key={key} value={key}>
              {meta.label}
            </option>
          ))}
        </select>
        <p className="mt-2 text-xs text-text-secondary">
          Fill in all other fields, and we'll calculate the {netProfitVariables[solveFor].label.toLowerCase()} for you.
        </p>
      </div>

      <form ref={formRef} onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
        <div>
          <Label htmlFor="netProfit" className={isFieldDisabled("netProfit") ? "text-text-muted" : ""}>
            Net Profit ($) {isFieldDisabled("netProfit") && "← Calculating this"}
          </Label>
          <Input
            id="netProfit"
            type="number"
            step={100}
            value={netProfit}
            onChange={handleNumberChange(setNetProfit)}
            disabled={isFieldDisabled("netProfit")}
            aria-label="Net profit amount"
            aria-required={!isFieldDisabled("netProfit")}
            className={isFieldDisabled("netProfit") ? "bg-accent-primary/10 border-accent-primary/50" : ""}
          />
        </div>

        <div>
          <Label htmlFor="revenue" className={isFieldDisabled("revenue") ? "text-text-muted" : ""}>
            Revenue ($) {isFieldDisabled("revenue") && "← Calculating this"}
          </Label>
          <Input
            id="revenue"
            type="number"
            step={1000}
            min={0}
            value={revenue}
            onChange={handleNumberChange(setRevenue)}
            disabled={isFieldDisabled("revenue")}
            aria-label="Revenue amount"
            aria-required={!isFieldDisabled("revenue")}
            className={isFieldDisabled("revenue") ? "bg-accent-primary/10 border-accent-primary/50" : ""}
          />
        </div>

        <div>
          <Label htmlFor="expenses" className={isFieldDisabled("expenses") ? "text-text-muted" : ""}>
            Expenses ($) {isFieldDisabled("expenses") && "← Calculating this"}
          </Label>
          <Input
            id="expenses"
            type="number"
            step={1000}
            min={0}
            value={expenses}
            onChange={handleNumberChange(setExpenses)}
            disabled={isFieldDisabled("expenses")}
            aria-label="Expenses amount"
            aria-required={!isFieldDisabled("expenses")}
            className={isFieldDisabled("expenses") ? "bg-accent-primary/10 border-accent-primary/50" : ""}
          />
        </div>

        <div>
          <Label htmlFor="taxRate" className={isFieldDisabled("taxRate") ? "text-text-muted" : ""}>
            Tax Rate (%) {isFieldDisabled("taxRate") && "← Calculating this"}
          </Label>
          <Input
            id="taxRate"
            type="number"
            step={0.1}
            min={0}
            max={100}
            value={taxRate}
            onChange={handleNumberChange(setTaxRate)}
            disabled={isFieldDisabled("taxRate")}
            aria-label="Tax rate percentage"
            aria-required={!isFieldDisabled("taxRate")}
            className={isFieldDisabled("taxRate") ? "bg-accent-primary/10 border-accent-primary/50" : ""}
          />
        </div>

        <div>
          <Label htmlFor="grossProfit" className={isFieldDisabled("grossProfit") ? "text-text-muted" : ""}>
            Gross Profit ($) {isFieldDisabled("grossProfit") && "← Calculating this"}
          </Label>
          <Input
            id="grossProfit"
            type="number"
            step={1000}
            value={grossProfit}
            onChange={handleNumberChange(setGrossProfit)}
            disabled={isFieldDisabled("grossProfit")}
            aria-label="Gross profit amount"
            aria-required={!isFieldDisabled("grossProfit")}
            className={isFieldDisabled("grossProfit") ? "bg-accent-primary/10 border-accent-primary/50" : ""}
          />
        </div>

        <div className="md:self-end flex gap-2">
          <Button type="submit" className="flex-1">
            Calculate {netProfitVariables[solveFor].label}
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
              {netProfitVariables[solveFor].label}
            </p>
            <p className="mt-2 text-4xl font-bold text-accent-primary" aria-live="polite">
              {solveFor === "taxRate"
                ? `${result.value.toFixed(2)}%`
                : currency.format(result.value)}
            </p>
            <p className="mt-3 text-sm text-text-secondary">{result.explanation}</p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-outline/30 bg-surface-muted/60 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-text-muted">Gross Profit</p>
              <p className="mt-2 text-2xl font-semibold text-text-primary">
                {currency.format(result.grossProfit)}
              </p>
            </div>
            <div className="rounded-2xl border border-outline/30 bg-surface-muted/60 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-text-muted">Tax Amount</p>
              <p className="mt-2 text-2xl font-semibold text-rose-400">
                {currency.format(result.taxAmount)}
              </p>
            </div>
            <div className="rounded-2xl border border-outline/30 bg-surface-muted/60 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-text-muted">Profit Margin</p>
              <p className="mt-2 text-2xl font-semibold text-accent-primary">
                {result.profitMargin.toFixed(2)}%
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
