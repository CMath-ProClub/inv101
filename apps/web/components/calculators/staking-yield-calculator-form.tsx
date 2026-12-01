"use client";

import { useState, useEffect, useRef, type ChangeEvent } from "react";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Button } from "../ui/button";
import { cn } from "../../lib/utils";
import {
  solveStakingYield,
  stakingYieldVariables,
  type StakingYieldVariable,
} from "../../lib/calculators/staking-yield";
import { useKeyboardShortcuts, commonCalculatorShortcuts } from "../../hooks/use-keyboard-shortcuts";
import { useCalculationHistory } from "../../hooks/use-calculation-history";
import { KeyboardShortcutsHelp } from "../ui/keyboard-shortcuts-help";
import { CalculationHistorySidebar } from "../ui/calculation-history-sidebar";

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 });

export function StakingYieldCalculatorForm({ className }: { className?: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [solveFor, setSolveFor] = useState<StakingYieldVariable>("annualReward");
  const [annualReward, setAnnualReward] = useState(500);
  const [stakedAmount, setStakedAmount] = useState(10000);
  const [apy, setApy] = useState(5);
  const [tokenPrice, setTokenPrice] = useState(100);
  const [result, setResult] = useState<ReturnType<typeof solveStakingYield> | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { history, saveCalculation, loadCalculation, deleteCalculation, clearHistory } = useCalculationHistory("staking-yield");

  const shortcuts = [
    commonCalculatorShortcuts.submit(() => formRef.current?.requestSubmit()),
    commonCalculatorShortcuts.reset(handleReset),
  ];

  useKeyboardShortcuts(shortcuts);

  useEffect(() => {
    if (result) {
      saveCalculation({ annualReward, stakedAmount, apy, tokenPrice }, result, solveFor);
    }
  }, [result]);

  const handleNumberChange = (setter: (value: number) => void) => (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const value = Number(event.target.value);
    setter(Number.isFinite(value) ? value : 0);
  };

  function handleSolveForChange(event: ChangeEvent<HTMLSelectElement>) {
    setSolveFor(event.target.value as StakingYieldVariable);
    setResult(null);
    setError(null);
  }

  function handleReset() {
    setAnnualReward(500);
    setStakedAmount(10000);
    setApy(5);
    setTokenPrice(100);
    setResult(null);
    setError(null);
  }

  function handleLoadCalculation(calc: any) {
    setAnnualReward(calc.inputs.annualReward || 500);
    setStakedAmount(calc.inputs.stakedAmount || 10000);
    setApy(calc.inputs.apy || 5);
    setTokenPrice(calc.inputs.tokenPrice || 100);
    if (calc.solveFor) setSolveFor(calc.solveFor);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const inputs = {
      annualReward: solveFor !== "annualReward" ? annualReward : undefined,
      stakedAmount: solveFor !== "stakedAmount" ? stakedAmount : undefined,
      apy: solveFor !== "apy" ? apy : undefined,
      tokenPrice,
    };

    const calculationResult = solveStakingYield(solveFor, inputs);

    if (!calculationResult) {
      setError("Unable to calculate. Please check your inputs and try again.");
      setResult(null);
      return;
    }

    setResult(calculationResult);
  }

  const isFieldDisabled = (field: StakingYieldVariable) => field === solveFor;

  return (
    <div className={cn("space-y-6", className)}>
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-text-primary">Staking Yield Calculator</h2>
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
          {Object.entries(stakingYieldVariables).map(([key, meta]) => (
            <option key={key} value={key}>
              {meta.label}
            </option>
          ))}
        </select>
        <p className="mt-2 text-xs text-text-secondary">
          Fill in all other fields, and we'll calculate the {stakingYieldVariables[solveFor].label.toLowerCase()} for you.
        </p>
      </div>

      <form ref={formRef} onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
        <div>
          <Label htmlFor="annualReward" className={isFieldDisabled("annualReward") ? "text-text-muted" : ""}>
            Annual Reward ($) {isFieldDisabled("annualReward") && "← Calculating this"}
          </Label>
          <Input
            id="annualReward"
            type="number"
            step={10}
            min={0}
            value={annualReward}
            onChange={handleNumberChange(setAnnualReward)}
            disabled={isFieldDisabled("annualReward")}
            aria-label="Annual reward amount"
            aria-required={!isFieldDisabled("annualReward")}
            className={isFieldDisabled("annualReward") ? "bg-accent-primary/10 border-accent-primary/50" : ""}
          />
        </div>

        <div>
          <Label htmlFor="stakedAmount" className={isFieldDisabled("stakedAmount") ? "text-text-muted" : ""}>
            Staked Amount ($) {isFieldDisabled("stakedAmount") && "← Calculating this"}
          </Label>
          <Input
            id="stakedAmount"
            type="number"
            step={100}
            min={0}
            value={stakedAmount}
            onChange={handleNumberChange(setStakedAmount)}
            disabled={isFieldDisabled("stakedAmount")}
            aria-label="Staked amount"
            aria-required={!isFieldDisabled("stakedAmount")}
            className={isFieldDisabled("stakedAmount") ? "bg-accent-primary/10 border-accent-primary/50" : ""}
          />
        </div>

        <div>
          <Label htmlFor="apy" className={isFieldDisabled("apy") ? "text-text-muted" : ""}>
            APY (%) {isFieldDisabled("apy") && "← Calculating this"}
          </Label>
          <Input
            id="apy"
            type="number"
            step={0.1}
            min={0}
            value={apy}
            onChange={handleNumberChange(setApy)}
            disabled={isFieldDisabled("apy")}
            aria-label="Annual percentage yield"
            aria-required={!isFieldDisabled("apy")}
            className={isFieldDisabled("apy") ? "bg-accent-primary/10 border-accent-primary/50" : ""}
          />
        </div>

        <div>
          <Label htmlFor="tokenPrice">Token Price ($)</Label>
          <Input
            id="tokenPrice"
            type="number"
            step={0.01}
            min={0}
            value={tokenPrice}
            onChange={handleNumberChange(setTokenPrice)}
            aria-label="Token price in dollars"
          />
        </div>

        <div className="md:col-span-2 md:flex md:justify-end gap-2">
          <Button type="submit" className="flex-1 md:flex-initial md:w-auto">
            Calculate {stakingYieldVariables[solveFor].label}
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
              {stakingYieldVariables[solveFor].label}
            </p>
            <p className="mt-2 text-4xl font-bold text-accent-primary" aria-live="polite">
              {solveFor === "apy"
                ? `${result.value.toFixed(2)}%`
                : currency.format(result.value)}
            </p>
            <p className="mt-3 text-sm text-text-secondary">{result.explanation}</p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-outline/30 bg-surface-muted/60 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-text-muted">Monthly Reward</p>
              <p className="mt-2 text-2xl font-semibold text-text-primary">
                {currency.format(result.monthlyReward)}
              </p>
            </div>
            <div className="rounded-2xl border border-outline/30 bg-surface-muted/60 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-text-muted">Daily Reward</p>
              <p className="mt-2 text-2xl font-semibold text-accent-primary">
                {currency.format(result.dailyReward)}
              </p>
            </div>
            <div className="rounded-2xl border border-outline/30 bg-surface-muted/60 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-text-muted">APY</p>
              <p className="mt-2 text-2xl font-semibold text-text-primary">
                {result.apy.toFixed(2)}%
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
