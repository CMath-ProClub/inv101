import { PortfolioComparisonClient } from "./portfolio-comparison-client";

export const metadata = {
    title: "Portfolio Comparison | Investing 101",
    description: "Compare your portfolio performance, allocation, and risk metrics against friends or market indices",
};

export default function PortfolioComparisonPage() {
    return <PortfolioComparisonClient />;
}
