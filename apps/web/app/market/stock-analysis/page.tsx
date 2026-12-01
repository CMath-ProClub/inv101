import { StockAnalysisClient } from "./stock-analysis-client";

export const metadata = {
    title: "Stock Analysis | Investing 101",
    description: "AI-powered stock analysis with comprehensive fundamentals, sentiment tracking, and risk assessment",
};

export default function StockAnalysisPage() {
    return <StockAnalysisClient />;
}
