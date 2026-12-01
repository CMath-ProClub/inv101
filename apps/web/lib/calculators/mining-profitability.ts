export type MiningProfitabilityVariable = 'dailyProfit' | 'hashRate' | 'powerCost' | 'btcPrice' | 'difficulty';

export interface MiningProfitInputs {
    dailyProfit?: number;
    hashRate?: number; // TH/s
    powerCost?: number; // $ per kWh
    powerConsumption?: number; // Watts
    btcPrice?: number;
    difficulty?: number;
    blockReward?: number; // BTC per block (default 6.25)
    poolFee?: number; // As percentage (default 1%)
}

export interface MiningProfitResult {
    value: number;
    dailyRevenue: number;
    dailyCost: number;
    dailyElectricityCost?: number;
    monthlyProfit: number;
    explanation: string;
}

function solveDailyProfit(inputs: MiningProfitInputs): number {
    const {
        hashRate = 0,
        powerCost = 0,
        powerConsumption = 0,
        btcPrice = 0,
        difficulty = 1,
        blockReward = 6.25,
        poolFee = 1,
    } = inputs;

    // Simplified mining calculation
    // Daily BTC = (hashRate × 86400 × blockReward) / (difficulty × 2^32)
    const secondsPerDay = 86400;
    const hashesPerBlock = difficulty * Math.pow(2, 32);
    const dailyBTC = (hashRate * 1e12 * secondsPerDay * blockReward) / hashesPerBlock;

    // Apply pool fee
    const dailyBTCAfterFee = dailyBTC * (1 - poolFee / 100);

    // Revenue in USD
    const dailyRevenue = dailyBTCAfterFee * btcPrice;

    // Electricity cost
    const dailyElectricityCost = (powerConsumption / 1000) * 24 * powerCost;

    return dailyRevenue - dailyElectricityCost;
}

function solveHashRate(inputs: MiningProfitInputs): number {
    const {
        dailyProfit = 0,
        powerCost = 0,
        powerConsumption = 0,
        btcPrice = 0,
        difficulty = 1,
        blockReward = 6.25,
        poolFee = 1,
    } = inputs;

    const dailyElectricityCost = (powerConsumption / 1000) * 24 * powerCost;
    const requiredRevenue = dailyProfit + dailyElectricityCost;

    // Reverse calculate hash rate
    const secondsPerDay = 86400;
    const hashesPerBlock = difficulty * Math.pow(2, 32);
    const dailyBTCNeeded = requiredRevenue / (btcPrice * (1 - poolFee / 100));

    const hashRate = (dailyBTCNeeded * hashesPerBlock) / (secondsPerDay * blockReward * 1e12);

    return hashRate;
}

function solvePowerCost(inputs: MiningProfitInputs): number {
    const {
        dailyProfit = 0,
        hashRate = 0,
        powerConsumption = 0,
        btcPrice = 0,
        difficulty = 1,
        blockReward = 6.25,
        poolFee = 1,
    } = inputs;

    // Calculate revenue
    const secondsPerDay = 86400;
    const hashesPerBlock = difficulty * Math.pow(2, 32);
    const dailyBTC = (hashRate * 1e12 * secondsPerDay * blockReward) / hashesPerBlock;
    const dailyBTCAfterFee = dailyBTC * (1 - poolFee / 100);
    const dailyRevenue = dailyBTCAfterFee * btcPrice;

    // Electricity cost = revenue - profit
    const dailyElectricityCost = dailyRevenue - dailyProfit;

    // Power cost per kWh
    const dailyKWh = (powerConsumption / 1000) * 24;
    if (dailyKWh === 0) return 0;

    return dailyElectricityCost / dailyKWh;
}

function solveBTCPrice(inputs: MiningProfitInputs): number {
    const {
        dailyProfit = 0,
        hashRate = 0,
        powerCost = 0,
        powerConsumption = 0,
        difficulty = 1,
        blockReward = 6.25,
        poolFee = 1,
    } = inputs;

    const dailyElectricityCost = (powerConsumption / 1000) * 24 * powerCost;
    const requiredRevenue = dailyProfit + dailyElectricityCost;

    const secondsPerDay = 86400;
    const hashesPerBlock = difficulty * Math.pow(2, 32);
    const dailyBTC = (hashRate * 1e12 * secondsPerDay * blockReward) / hashesPerBlock;
    const dailyBTCAfterFee = dailyBTC * (1 - poolFee / 100);

    if (dailyBTCAfterFee === 0) return 0;

    return requiredRevenue / dailyBTCAfterFee;
}

export function solveMiningProfitability(
    solveFor: MiningProfitabilityVariable,
    inputs: MiningProfitInputs
): MiningProfitResult | null {
    let value: number;

    switch (solveFor) {
        case 'dailyProfit':
            value = solveDailyProfit(inputs);
            break;
        case 'hashRate':
            value = solveHashRate(inputs);
            break;
        case 'powerCost':
            value = solvePowerCost(inputs);
            break;
        case 'btcPrice':
            value = solveBTCPrice(inputs);
            break;
        case 'difficulty':
            return null; // Difficulty is network-determined
    }

    if (!isFinite(value)) return null;

    const allInputs = { ...inputs, [solveFor]: value };
    const dailyProfit = allInputs.dailyProfit ?? solveDailyProfit(allInputs);

    // Electricity cost
    const dailyElectricityCost = ((allInputs.powerConsumption || 0) / 1000) * 24 * (allInputs.powerCost || 0);

    // Revenue = Profit + Cost
    const dailyRevenue = dailyProfit + dailyElectricityCost;
    const monthlyProfit = dailyProfit * 30;

    const explanation = generateExplanation(solveFor, allInputs, value);

    return {
        value,
        dailyRevenue,
        dailyCost: dailyElectricityCost,
        dailyElectricityCost,
        monthlyProfit,
        explanation,
    };
}

function generateExplanation(solveFor: MiningProfitabilityVariable, inputs: MiningProfitInputs, result: number): string {
    const { hashRate, powerCost, btcPrice, powerConsumption } = inputs;

    switch (solveFor) {
        case 'dailyProfit':
            return `Mining at ${hashRate} TH/s with BTC at $${btcPrice?.toLocaleString()} and $${powerCost}/kWh electricity generates $${result.toLocaleString(undefined, { maximumFractionDigits: 2 })}/day profit.`;
        case 'hashRate':
            return `To earn $${inputs.dailyProfit?.toLocaleString()}/day with current conditions, you need ${result.toFixed(2)} TH/s hash rate.`;
        case 'powerCost':
            return `To achieve $${inputs.dailyProfit?.toLocaleString()}/day profit with ${hashRate} TH/s, electricity cost should be $${result.toFixed(4)}/kWh.`;
        case 'btcPrice':
            return `To earn $${inputs.dailyProfit?.toLocaleString()}/day with ${hashRate} TH/s at $${powerCost}/kWh, BTC price needs to be $${result.toLocaleString(undefined, { maximumFractionDigits: 2 })}.`;
        default:
            return '';
    }
}

export const miningProfitabilityVariables = {
    dailyProfit: { label: 'Daily Profit', unit: '$', placeholder: '50' },
    hashRate: { label: 'Hash Rate', unit: 'TH/s', placeholder: '100' },
    powerCost: { label: 'Power Cost', unit: '$/kWh', placeholder: '0.10' },
    btcPrice: { label: 'BTC Price', unit: '$', placeholder: '45000' },
    difficulty: { label: 'Network Difficulty', unit: '', placeholder: '50000000000000' },
} as const;
