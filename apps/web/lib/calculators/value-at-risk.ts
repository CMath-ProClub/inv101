export type VaRVariable = 'valueAtRisk' | 'portfolioValue' | 'volatility' | 'confidenceLevel' | 'timeHorizon';

export interface VaRInputs {
    valueAtRisk?: number;
    portfolioValue?: number;
    volatility?: number; // Annual volatility as percentage
    confidenceLevel?: number; // 90, 95, 99
    timeHorizon?: number; // Days
}

export interface VaRResult {
    value: number;
    valueAtRisk: number;
    portfolioValue: number;
    riskPercent: number;
    explanation: string;
}

// Z-scores for common confidence levels
const Z_SCORES: Record<number, number> = {
    90: 1.282,
    95: 1.645,
    99: 2.326,
};

function solveValueAtRisk(inputs: VaRInputs): number {
    const { portfolioValue = 0, volatility = 0, confidenceLevel = 95, timeHorizon = 1 } = inputs;
    const z = Z_SCORES[confidenceLevel] || 1.645;
    const dailyVol = (volatility / 100) / Math.sqrt(252); // Convert annual to daily
    const timeAdjustedVol = dailyVol * Math.sqrt(timeHorizon);
    return portfolioValue * z * timeAdjustedVol;
}

function solvePortfolioValue(inputs: VaRInputs): number {
    const { valueAtRisk = 0, volatility = 0, confidenceLevel = 95, timeHorizon = 1 } = inputs;
    const z = Z_SCORES[confidenceLevel] || 1.645;
    const dailyVol = (volatility / 100) / Math.sqrt(252);
    const timeAdjustedVol = dailyVol * Math.sqrt(timeHorizon);
    if (z * timeAdjustedVol === 0) return 0;
    return valueAtRisk / (z * timeAdjustedVol);
}

function solveVolatility(inputs: VaRInputs): number {
    const { valueAtRisk = 0, portfolioValue = 0, confidenceLevel = 95, timeHorizon = 1 } = inputs;
    const z = Z_SCORES[confidenceLevel] || 1.645;
    if (portfolioValue === 0 || z === 0) return 0;
    const timeAdjustedVol = valueAtRisk / (portfolioValue * z);
    const dailyVol = timeAdjustedVol / Math.sqrt(timeHorizon);
    return dailyVol * Math.sqrt(252) * 100; // Convert to annual percentage
}

export function solveVaR(
    solveFor: VaRVariable,
    inputs: VaRInputs
): VaRResult | null {
    let value: number;

    switch (solveFor) {
        case 'valueAtRisk':
            value = solveValueAtRisk(inputs);
            break;
        case 'portfolioValue':
            value = solvePortfolioValue(inputs);
            break;
        case 'volatility':
            value = solveVolatility(inputs);
            break;
        case 'confidenceLevel':
        case 'timeHorizon':
            return null; // These require iterative solving, skip for now
    }

    if (!isFinite(value) || value < 0) return null;

    const allInputs = { ...inputs, [solveFor]: value };
    const valueAtRisk = allInputs.valueAtRisk || solveValueAtRisk(allInputs);
    const portfolioValue = allInputs.portfolioValue || solvePortfolioValue(allInputs);
    const riskPercent = portfolioValue > 0 ? (valueAtRisk / portfolioValue) * 100 : 0;

    const explanation = generateExplanation(solveFor, allInputs, value);

    return {
        value,
        valueAtRisk,
        portfolioValue,
        riskPercent,
        explanation
    };
}

function generateExplanation(solveFor: VaRVariable, inputs: VaRInputs, result: number): string {
    const { portfolioValue, volatility, confidenceLevel, timeHorizon } = inputs;

    switch (solveFor) {
        case 'valueAtRisk':
            return `A $${portfolioValue?.toLocaleString()} portfolio with ${volatility}% volatility has a ${confidenceLevel}% confidence VaR of $${result.toLocaleString(undefined, { maximumFractionDigits: 2 })} over ${timeHorizon} day(s).`;
        case 'portfolioValue':
            return `To have a VaR of $${inputs.valueAtRisk?.toLocaleString()} with ${volatility}% volatility at ${confidenceLevel}% confidence, portfolio value should be $${result.toLocaleString(undefined, { maximumFractionDigits: 2 })}.`;
        case 'volatility':
            return `A $${portfolioValue?.toLocaleString()} portfolio with VaR of $${inputs.valueAtRisk?.toLocaleString()} at ${confidenceLevel}% confidence has ${result.toFixed(2)}% annual volatility.`;
        default:
            return '';
    }
}

export const varVariables = {
    valueAtRisk: { label: 'Value at Risk', unit: '$', placeholder: '10000' },
    portfolioValue: { label: 'Portfolio Value', unit: '$', placeholder: '100000' },
    volatility: { label: 'Annual Volatility', unit: '%', placeholder: '20' },
    confidenceLevel: { label: 'Confidence Level', unit: '%', placeholder: '95' },
    timeHorizon: { label: 'Time Horizon', unit: 'days', placeholder: '1' },
} as const;
