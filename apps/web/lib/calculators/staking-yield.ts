export type StakingYieldVariable = 'annualReward' | 'stakedAmount' | 'apy' | 'lockPeriod';

export interface StakingYieldInputs {
    annualReward?: number;
    stakedAmount?: number;
    apy?: number; // As percentage
    lockPeriod?: number; // In days
    compoundingFrequency?: number; // Times per year (default 365 for daily)
}

export interface StakingYieldResult {
    value: number;
    dailyReward: number;
    monthlyReward: number;
    explanation: string;
    apy: number;
}

function solveAnnualReward(inputs: StakingYieldInputs): number {
    const { stakedAmount = 0, apy = 0, compoundingFrequency = 365 } = inputs;

    // With compounding: FV = P × (1 + r/n)^n
    const r = apy / 100;
    const n = compoundingFrequency;
    const futureValue = stakedAmount * Math.pow(1 + r / n, n);

    return futureValue - stakedAmount;
}

function solveStakedAmount(inputs: StakingYieldInputs): number {
    const { annualReward = 0, apy = 0, compoundingFrequency = 365 } = inputs;

    const r = apy / 100;
    const n = compoundingFrequency;
    const growthFactor = Math.pow(1 + r / n, n);

    // annualReward = stakedAmount × (growthFactor - 1)
    return annualReward / (growthFactor - 1);
}

function solveAPY(inputs: StakingYieldInputs): number {
    const { annualReward = 0, stakedAmount = 0, compoundingFrequency = 365 } = inputs;

    if (stakedAmount === 0) return 0;

    const n = compoundingFrequency;
    const growthFactor = (annualReward / stakedAmount) + 1;

    // r = ((growthFactor^(1/n)) - 1) × n
    const r = (Math.pow(growthFactor, 1 / n) - 1) * n;

    return r * 100;
}

export function solveStakingYield(
    solveFor: StakingYieldVariable,
    inputs: StakingYieldInputs
): StakingYieldResult | null {
    let value: number;

    switch (solveFor) {
        case 'annualReward':
            value = solveAnnualReward(inputs);
            break;
        case 'stakedAmount':
            value = solveStakedAmount(inputs);
            break;
        case 'apy':
            value = solveAPY(inputs);
            break;
        case 'lockPeriod':
            return null; // Lock period doesn't affect yield calculation (in this simple model)
    }

    if (!isFinite(value) || value < 0) return null;

    const allInputs = { ...inputs, [solveFor]: value };
    const annualReward = allInputs.annualReward || solveAnnualReward(allInputs);
    const dailyReward = annualReward / 365;
    const monthlyReward = annualReward / 12;

    const explanation = generateExplanation(solveFor, allInputs, value);

    return {
        value,
        dailyReward,
        monthlyReward,
        explanation,
        apy: allInputs.apy || solveAPY(allInputs)
    };
}

function generateExplanation(solveFor: StakingYieldVariable, inputs: StakingYieldInputs, result: number): string {
    const { stakedAmount, apy, lockPeriod } = inputs;

    switch (solveFor) {
        case 'annualReward':
            return `Staking $${stakedAmount?.toLocaleString()} at ${apy}% APY${lockPeriod ? ` for ${lockPeriod} days` : ''} yields $${result.toLocaleString(undefined, { maximumFractionDigits: 2 })} annually.`;
        case 'stakedAmount':
            return `To earn $${inputs.annualReward?.toLocaleString()} per year at ${apy}% APY, stake $${result.toLocaleString(undefined, { maximumFractionDigits: 2 })}.`;
        case 'apy':
            return `Earning $${inputs.annualReward?.toLocaleString()} on $${stakedAmount?.toLocaleString()} staked represents a ${result.toFixed(2)}% APY.`;
        default:
            return '';
    }
}

export const stakingYieldVariables = {
    annualReward: { label: 'Annual Reward', unit: '$', placeholder: '1000' },
    stakedAmount: { label: 'Staked Amount', unit: '$', placeholder: '10000' },
    apy: { label: 'APY', unit: '%', placeholder: '10' },
    lockPeriod: { label: 'Lock Period', unit: 'days', placeholder: '90' },
} as const;
