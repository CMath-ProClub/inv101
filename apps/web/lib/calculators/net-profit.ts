export type NetProfitVariable = 'netProfit' | 'revenue' | 'expenses' | 'taxRate' | 'grossProfit';

export interface NetProfitInputs {
    netProfit?: number;
    revenue?: number;
    expenses?: number;
    taxRate?: number; // As percentage
    grossProfit?: number;
}

export interface NetProfitResult {
    value: number;
    grossProfit: number;
    taxAmount: number;
    profitMargin: number;
    explanation: string;
}

function solveNetProfit(inputs: NetProfitInputs): number {
    const { revenue = 0, expenses = 0, taxRate = 0, grossProfit } = inputs;

    const gp = grossProfit !== undefined ? grossProfit : revenue - expenses;
    const taxAmount = gp * (taxRate / 100);
    return gp - taxAmount;
}

function solveRevenue(inputs: NetProfitInputs): number {
    const { netProfit = 0, expenses = 0, taxRate = 0 } = inputs;

    // Net = (Revenue - Expenses) × (1 - TaxRate/100)
    // Solve for Revenue: Revenue = (Net / (1 - TaxRate/100)) + Expenses
    const taxMultiplier = 1 - taxRate / 100;
    if (taxMultiplier === 0) return 0;

    return (netProfit / taxMultiplier) + expenses;
}

function solveExpenses(inputs: NetProfitInputs): number {
    const { netProfit = 0, revenue = 0, taxRate = 0 } = inputs;

    // Net = (Revenue - Expenses) × (1 - TaxRate/100)
    // Solve for Expenses: Expenses = Revenue - (Net / (1 - TaxRate/100))
    const taxMultiplier = 1 - taxRate / 100;
    if (taxMultiplier === 0) return 0;

    return revenue - (netProfit / taxMultiplier);
}

function solveTaxRate(inputs: NetProfitInputs): number {
    const { netProfit = 0, revenue = 0, expenses = 0, grossProfit } = inputs;

    const gp = grossProfit !== undefined ? grossProfit : revenue - expenses;
    if (gp === 0) return 0;

    // Net = GP × (1 - TaxRate/100)
    // TaxRate = (1 - Net/GP) × 100
    return (1 - netProfit / gp) * 100;
}

function solveGrossProfit(inputs: NetProfitInputs): number {
    const { netProfit = 0, taxRate = 0 } = inputs;

    // Net = GP × (1 - TaxRate/100)
    // GP = Net / (1 - TaxRate/100)
    const taxMultiplier = 1 - taxRate / 100;
    if (taxMultiplier === 0) return 0;

    return netProfit / taxMultiplier;
}

export function solveNetProfitTax(
    solveFor: NetProfitVariable,
    inputs: NetProfitInputs
): NetProfitResult | null {
    let value: number;

    switch (solveFor) {
        case 'netProfit':
            value = solveNetProfit(inputs);
            break;
        case 'revenue':
            value = solveRevenue(inputs);
            break;
        case 'expenses':
            value = solveExpenses(inputs);
            break;
        case 'taxRate':
            value = solveTaxRate(inputs);
            break;
        case 'grossProfit':
            value = solveGrossProfit(inputs);
            break;
    }

    if (!isFinite(value)) return null;

    const allInputs = { ...inputs, [solveFor]: value };
    const revenue = allInputs.revenue || solveRevenue(allInputs);
    const expenses = allInputs.expenses || solveExpenses(allInputs);
    const grossProfit = allInputs.grossProfit || (revenue - expenses);
    const taxRate = allInputs.taxRate || 0;
    const taxAmount = grossProfit * (taxRate / 100);
    const netProfit = grossProfit - taxAmount;
    const profitMargin = revenue > 0 ? (netProfit / revenue) * 100 : 0;

    const explanation = generateExplanation(solveFor, allInputs, value);

    return {
        value,
        grossProfit,
        taxAmount,
        profitMargin,
        explanation,
    };
}

function generateExplanation(solveFor: NetProfitVariable, inputs: NetProfitInputs, result: number): string {
    const { revenue, expenses, taxRate, netProfit, grossProfit } = inputs;

    switch (solveFor) {
        case 'netProfit':
            return `Revenue of $${revenue?.toLocaleString()} minus $${expenses?.toLocaleString()} expenses, taxed at ${taxRate}%, results in $${result.toLocaleString(undefined, { maximumFractionDigits: 2 })} net profit.`;
        case 'revenue':
            return `To achieve $${netProfit?.toLocaleString()} net profit with $${expenses?.toLocaleString()} expenses at ${taxRate}% tax, you need $${result.toLocaleString(undefined, { maximumFractionDigits: 2 })} in revenue.`;
        case 'expenses':
            return `To net $${netProfit?.toLocaleString()} from $${revenue?.toLocaleString()} revenue at ${taxRate}% tax, expenses should be $${result.toLocaleString(undefined, { maximumFractionDigits: 2 })}.`;
        case 'taxRate':
            return `A gross profit of $${grossProfit?.toLocaleString()} resulting in $${netProfit?.toLocaleString()} net profit represents a ${result.toFixed(2)}% tax rate.`;
        case 'grossProfit':
            return `To achieve $${netProfit?.toLocaleString()} net profit at ${taxRate}% tax, you need $${result.toLocaleString(undefined, { maximumFractionDigits: 2 })} in gross profit.`;
        default:
            return '';
    }
}

export const netProfitVariables = {
    netProfit: { label: 'Net Profit', unit: '$', placeholder: '50000' },
    revenue: { label: 'Revenue', unit: '$', placeholder: '200000' },
    expenses: { label: 'Expenses', unit: '$', placeholder: '100000' },
    taxRate: { label: 'Tax Rate', unit: '%', placeholder: '25' },
    grossProfit: { label: 'Gross Profit', unit: '$', placeholder: '100000' },
} as const;
