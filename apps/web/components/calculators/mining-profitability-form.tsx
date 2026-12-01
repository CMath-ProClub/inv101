"use client";

import { useState, useEffect, useRef, type ChangeEvent } from "react";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Button } from "../ui/button";
import { cn } from "../../lib/utils";
import {
  solveMiningProfitability,
  miningProfitabilityVariables,
  type MiningProfitabilityVariable,
} from "../../lib/calculators/mining-profitability";
import { useKeyboardShortcuts, commonCalculatorShortcuts } from "../../hooks/use-keyboard-shortcuts";
import { useCalculationHistory } from "../../hooks/use-calculation-history";
import { KeyboardShortcutsHelp } from "../ui/keyboard-shortcuts-help";
import { CalculationHistorySidebar } from "../ui/calculation-history-sidebar";

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 });

export function MiningProfitabilityForm({ className }: { className?: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [solveFor, setSolveFor] = useState<MiningProfitabilityVariable>("dailyProfit");
  const [dailyProfit, setDailyProfit] = useState(10);
  const [hashRate, setHashRate] = useState(100);
  const [powerConsumption, setPowerConsumption] = useState(1500);
  const [powerCost, setPowerCost] = useState(0.12);
  const [blockReward, setBlockReward] = useState(6.25);
  const [coinPrice, setCoinPrice] = useState(40000);
  const [result, setResult] = useState<ReturnType<typeof solveMiningProfitability> | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { history, saveCalculation, loadCalculation, deleteCalculation, clearHistory } = useCalculationHistory("mining-profitability");

  const shortcuts = [
    commonCalculatorShortcuts.submit(() => formRef.current?.requestSubmit()),
    commonCalculatorShortcuts.reset(handleReset),
  ];

  useKeyboardShortcuts(shortcuts);

  useEffect(() => {
    if (result) {
      saveCalculation({ dailyProfit, hashRate, powerConsumption, powerCost, blockReward, coinPrice }, result, solveFor);
    }
  }, [result]);

  const handleNumberChange = (setter: (value: number) => void) => (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const value = Number(event.target.value);
    setter(Number.isFinite(value) ? value : 0);
  };

  function handleSolveForChange(event: ChangeEvent<HTMLSelectElement>) {
    setSolveFor(event.target.value as MiningProfitabilityVariable);
    setResult(null);
    setError(null);
  }

  function handleReset() {
    setDailyProfit(10);
    setHashRate(100);
    setPowerConsumption(1500);
    setPowerCost(0.12);
    setBlockReward(6.25);
    setCoinPrice(40000);
    setResult(null);
    setError(null);
  }

  function handleLoadCalculation(calc: any) {
    setDailyProfit(calc.inputs.dailyProfit || 10);
    setHashRate(calc.inputs.hashRate || 100);
    setPowerConsumption(calc.inputs.powerConsumption || 1500);
    setPowerCost(calc.inputs.powerCost || 0.12);
    setBlockReward(calc.inputs.blockReward || 6.25);
    setCoinPrice(calc.inputs.coinPrice || 40000);
    if (calc.solveFor) setSolveFor(calc.solveFor);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const inputs = {
      dailyProfit: solveFor !== "dailyProfit" ? dailyProfit : undefined,
      hashRate: solveFor !== "hashRate" ? hashRate : undefined,
      powerConsumption,
      powerCost: solveFor !== "powerCost" ? powerCost : undefined,
      blockReward,
      coinPrice,
    };

    const calculationResult = solveMiningProfitability(solveFor, inputs);

    if (!calculationResult) {
      setError("Unable to calculate. Please check your inputs and try again.");
      setResult(null);
      return;
    }

    setResult(calculationResult);
  }

  const isFieldDisabled = (field: MiningProfitabilityVariable) => field === solveFor;

  return (
    <div className={cn("space-y-6", className)}>
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-text-primary">Mining Profitability Calculator</h2>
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
          {Object.entries(miningProfitabilityVariables).map(([key, meta]: [string, any]) => (
            <option key={key} value={key}>
              {meta.label}
            </option>
          ))}
        </select>
        <p className="mt-2 text-xs text-text-secondary">
          Fill in all other fields, and we'll calculate the {miningProfitabilityVariables[solveFor].label.toLowerCase()} for you.
        </p>
      </div>

      <form ref={formRef} onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
        <div>
          <Label htmlFor="dailyProfit" className={isFieldDisabled("dailyProfit") ? "text-text-muted" : ""}>
            Daily Profit ($) {isFieldDisabled("dailyProfit") && "← Calculating this"}
          </Label>
          <Input
            id="dailyProfit"
            type="number"
            step={0.01}
            value={dailyProfit}
            onChange={handleNumberChange(setDailyProfit)}
            disabled={isFieldDisabled("dailyProfit")}
            aria-label="Daily profit amount"
            aria-required={!isFieldDisabled("dailyProfit")}
            className={isFieldDisabled("dailyProfit") ? "bg-accent-primary/10 border-accent-primary/50" : ""}
          />
        </div>

        <div>
          <Label htmlFor="hashRate" className={isFieldDisabled("hashRate") ? "text-text-muted" : ""}>
            Hash Rate (TH/s) {isFieldDisabled("hashRate") && "← Calculating this"}
          </Label>
          <Input
            id="hashRate"
            type="number"
            step={1}
            min={0}
            value={hashRate}
            onChange={handleNumberChange(setHashRate)}
            disabled={isFieldDisabled("hashRate")}
            aria-label="Hash rate in terahashes per second"
            aria-required={!isFieldDisabled("hashRate")}
            className={isFieldDisabled("hashRate") ? "bg-accent-primary/10 border-accent-primary/50" : ""}
          />
        </div>

        <div>
          <Label htmlFor="powerConsumption" className="text-text-primary">
            Power Consumption (W)
          </Label>
          <Input
            id="powerConsumption"
            type="number"
            step={10}
            min={0}
            value={powerConsumption}
            onChange={handleNumberChange(setPowerConsumption)}
            aria-label="Power consumption in watts"
          />
        </div>

        <div>
          <Label htmlFor="powerCost" className={isFieldDisabled("powerCost") ? "text-text-muted" : ""}>
            Electricity Cost ($/kWh) {isFieldDisabled("powerCost") && "← Calculating this"}
          </Label>
          <Input
            id="powerCost"
            type="number"
            step={0.01}
            min={0}
            value={powerCost}
            onChange={handleNumberChange(setPowerCost)}
            disabled={isFieldDisabled("powerCost")}
            aria-label="Electricity cost per kilowatt hour"
            aria-required={!isFieldDisabled("powerCost")}
            className={isFieldDisabled("powerCost") ? "bg-accent-primary/10 border-accent-primary/50" : ""}
          />
        </div>

        <div>
          <Label htmlFor="blockReward">Block Reward</Label>
          <Input
            id="blockReward"
            type="number"
            step={0.01}
            min={0}
            value={blockReward}
            onChange={handleNumberChange(setBlockReward)}
            aria-label="Block reward amount"
          />
        </div>

        <div>
          <Label htmlFor="coinPrice">Coin Price ($)</Label>
          <Input
            id="coinPrice"
            type="number"
            step={100}
            min={0}
            value={coinPrice}
            onChange={handleNumberChange(setCoinPrice)}
            aria-label="Coin price in dollars"
          />
        </div>

        <div className="md:col-span-2 md:flex md:justify-end gap-2">
          <Button type="submit" className="flex-1 md:flex-initial md:w-auto">
            Calculate {miningProfitabilityVariables[solveFor].label}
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
              {miningProfitabilityVariables[solveFor].label}
            </p>
            <p className="mt-2 text-4xl font-bold text-accent-primary" aria-live="polite">
              {solveFor === "hashRate"
                ? `${result.value.toFixed(2)} TH/s`
                : solveFor === "powerCost"
                  ? `$${result.value.toFixed(4)}/kWh`
                  : currency.format(result.value)}
            </p>
            <p className="mt-3 text-sm text-text-secondary">{result.explanation}</p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-outline/30 bg-surface-muted/60 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-text-muted">Daily Revenue</p>
              <p className="mt-2 text-2xl font-semibold text-text-primary">
                {currency.format(result.dailyRevenue)}
              </p>
            </div>
            <div className="rounded-2xl border border-outline/30 bg-surface-muted/60 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-text-muted">Daily Cost</p>
              <p className="mt-2 text-2xl font-semibold text-rose-400">
                {currency.format(result.dailyCost)}
              </p>
            </div>
            <div className="rounded-2xl border border-outline/30 bg-surface-muted/60 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-text-muted">Monthly Profit</p>
              <p className="mt-2 text-2xl font-semibold text-accent-primary">
                {currency.format(result.monthlyProfit)}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
