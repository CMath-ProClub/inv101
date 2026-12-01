"use client";

import { useState, useEffect, useRef, type ChangeEvent } from "react";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Button } from "../ui/button";
import { cn } from "../../lib/utils";
import {
  solveCapitalGains,
  capitalGainsVariables,
  type CapitalGainsVariable,
} from "../../lib/calculators/capital-gains";
import { useKeyboardShortcuts, commonCalculatorShortcuts } from "../../hooks/use-keyboard-shortcuts";
import { useCalculationHistory } from "../../hooks/use-calculation-history";
import { KeyboardShortcutsHelp } from "../ui/keyboard-shortcuts-help";
import { CalculationHistorySidebar } from "../ui/calculation-history-sidebar";

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 });

export function CapitalGainsCalculatorForm({ className }: { className?: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [solveFor, setSolveFor] = useState<CapitalGainsVariable>("taxOwed");
  const [taxOwed, setTaxOwed] = useState(3000);
  const [capitalGain, setCapitalGain] = useState(20000);
  const [taxRate, setTaxRate] = useState(15);
  const [purchasePrice, setPurchasePrice] = useState(50000);
  const [salePrice, setSalePrice] = useState(70000);
  const [result, setResult] = useState<ReturnType<typeof solveCapitalGains> | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { history, saveCalculation, loadCalculation, deleteCalculation, clearHistory } = useCalculationHistory("capital-gains");

  const shortcuts = [
    commonCalculatorShortcuts.submit(() => formRef.current?.requestSubmit()),
    commonCalculatorShortcuts.reset(handleReset),
  ];

  useKeyboardShortcuts(shortcuts);

  useEffect(() => {
    if (result) {
      saveCalculation({ taxOwed, capitalGain, taxRate, purchasePrice, salePrice }, result, solveFor);
    }
  }, [result]);

  const handleNumberChange = (setter: (value: number) => void) => (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const value = Number(event.target.value);
    setter(Number.isFinite(value) ? value : 0);
  };

  function handleSolveForChange(event: ChangeEvent<HTMLSelectElement>) {
    setSolveFor(event.target.value as CapitalGainsVariable);
    setResult(null);
    setError(null);
  }

  function handleReset() {
    setTaxOwed(3000);
    setCapitalGain(20000);
    setTaxRate(15);
    setPurchasePrice(50000);
    setSalePrice(70000);
    setResult(null);
    setError(null);
  }

  function handleLoadCalculation(calc: any) {
    setTaxOwed(calc.inputs.taxOwed || 3000);
    setCapitalGain(calc.inputs.capitalGain || 20000);
    setTaxRate(calc.inputs.taxRate || 15);
    setPurchasePrice(calc.inputs.purchasePrice || 50000);
    setSalePrice(calc.inputs.salePrice || 70000);
    if (calc.solveFor) setSolveFor(calc.solveFor);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const inputs = {
      taxOwed: solveFor !== "taxOwed" ? taxOwed : undefined,
      capitalGain: solveFor !== "capitalGain" ? capitalGain : undefined,
      taxRate: solveFor !== "taxRate" ? taxRate : undefined,
      purchasePrice: solveFor !== "purchasePrice" ? purchasePrice : undefined,
      salePrice: solveFor !== "salePrice" ? salePrice : undefined,
    };

    const calculationResult = solveCapitalGains(solveFor, inputs);

    if (!calculationResult) {
      setError("Unable to calculate. Please check your inputs and try again.");
      setResult(null);
      return;
    }

    setResult(calculationResult);
  }

  const isFieldDisabled = (field: CapitalGainsVariable) => field === solveFor;

  return (
    <div className={cn("space-y-6", className)}>
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-text-primary">Capital Gains Tax Calculator</h2>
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
          {Object.entries(capitalGainsVariables).map(([key, meta]) => (
            <option key={key} value={key}>
              {meta.label}
            </option>
          ))}
        </select>
        <p className="mt-2 text-xs text-text-secondary">
          Fill in all other fields, and we'll calculate the {capitalGainsVariables[solveFor].label.toLowerCase()} for you.
        </p>
      </div>

      <form ref={formRef} onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
        <div>
          <Label htmlFor="taxOwed" className={isFieldDisabled("taxOwed") ? "text-text-muted" : ""}>
            Tax Owed ($) {isFieldDisabled("taxOwed") && "← Calculating this"}
          </Label>
          <Input
            id="taxOwed"
            type="number"
            step={100}
            min={0}
            value={taxOwed}
            onChange={handleNumberChange(setTaxOwed)}
            disabled={isFieldDisabled("taxOwed")}
            aria-label="Tax owed amount"
            aria-required={!isFieldDisabled("taxOwed")}
            className={isFieldDisabled("taxOwed") ? "bg-accent-primary/10 border-accent-primary/50" : ""}
          />
        </div>

        <div>
          <Label htmlFor="capitalGain" className={isFieldDisabled("capitalGain") ? "text-text-muted" : ""}>
            Capital Gain ($) {isFieldDisabled("capitalGain") && "← Calculating this"}
          </Label>
          <Input
            id="capitalGain"
            type="number"
            step={100}
            value={capitalGain}
            onChange={handleNumberChange(setCapitalGain)}
            disabled={isFieldDisabled("capitalGain")}
            aria-label="Capital gain amount"
            aria-required={!isFieldDisabled("capitalGain")}
            className={isFieldDisabled("capitalGain") ? "bg-accent-primary/10 border-accent-primary/50" : ""}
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
          <Label htmlFor="purchasePrice" className={isFieldDisabled("purchasePrice") ? "text-text-muted" : ""}>
            Purchase Price ($) {isFieldDisabled("purchasePrice") && "← Calculating this"}
          </Label>
          <Input
            id="purchasePrice"
            type="number"
            step={100}
            min={0}
            value={purchasePrice}
            onChange={handleNumberChange(setPurchasePrice)}
            disabled={isFieldDisabled("purchasePrice")}
            aria-label="Purchase price amount"
            aria-required={!isFieldDisabled("purchasePrice")}
            className={isFieldDisabled("purchasePrice") ? "bg-accent-primary/10 border-accent-primary/50" : ""}
          />
        </div>

        <div>
          <Label htmlFor="salePrice" className={isFieldDisabled("salePrice") ? "text-text-muted" : ""}>
            Sale Price ($) {isFieldDisabled("salePrice") && "← Calculating this"}
          </Label>
          <Input
            id="salePrice"
            type="number"
            step={100}
            min={0}
            value={salePrice}
            onChange={handleNumberChange(setSalePrice)}
            disabled={isFieldDisabled("salePrice")}
            aria-label="Sale price amount"
            aria-required={!isFieldDisabled("salePrice")}
            className={isFieldDisabled("salePrice") ? "bg-accent-primary/10 border-accent-primary/50" : ""}
          />
        </div>

        <div className="md:self-end flex gap-2">
          <Button type="submit" className="flex-1">
            Calculate {capitalGainsVariables[solveFor].label}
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
              {capitalGainsVariables[solveFor].label}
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
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-text-muted">Capital Gain</p>
              <p className="mt-2 text-2xl font-semibold text-text-primary">
                {currency.format(result.capitalGain)}
              </p>
            </div>
            <div className="rounded-2xl border border-outline/30 bg-surface-muted/60 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-text-muted">Net Proceeds</p>
              <p className="mt-2 text-2xl font-semibold text-accent-primary">
                {currency.format(result.netProceeds)}
              </p>
            </div>
            <div className="rounded-2xl border border-outline/30 bg-surface-muted/60 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-text-muted">Effective Rate</p>
              <p className="mt-2 text-2xl font-semibold text-text-primary">
                {((result.capitalGain > 0 ? (taxOwed / result.capitalGain) * 100 : 0)).toFixed(2)}%
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
