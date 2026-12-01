"use client";

import { useState, useEffect } from "react";
import { BarChart3, TrendingUp, TrendingDown, Users, ArrowRightLeft, PieChart } from "lucide-react";
import { cn } from "../../../lib/utils";
import { Button } from "../../../components/ui/button";
import { ApiClient } from "../../../lib/api-client";

interface Portfolio {
    id: string;
    name: string;
    role: string;
    avatar: string;
    value: number;
    return: number;
    returnPercent: number;
    trades: number;
    winRate: number;
    wins: number;
    losses: number;
    holdings: {
        symbol: string;
        shares: number;
        value: number;
        color: string;
    }[];
    history: number[];
}

const MOCK_PORTFOLIOS: Record<string, Portfolio> = {
    me: {
        id: "me",
        name: "Carter Matherne",
        role: "Rookie Investor",
        avatar: "CM",
        value: 52450,
        return: 2450,
        returnPercent: 12.5,
        trades: 24,
        winRate: 67,
        wins: 16,
        losses: 8,
        holdings: [
            { symbol: "AAPL", shares: 15, value: 2745, color: "#60A5FA" },
            { symbol: "MSFT", shares: 12, value: 4320, color: "#34D399" },
            { symbol: "GOOGL", shares: 8, value: 1120, color: "#FBBF24" },
            { symbol: "TSLA", shares: 10, value: 2450, color: "#F87171" },
            { symbol: "NVDA", shares: 6, value: 2988, color: "#A78BFA" },
        ],
        history: [48000, 48500, 49200, 48800, 49500, 50200, 51000, 50800, 51500, 52450],
    },
    friend: {
        id: "friend",
        name: "Sarah Miller",
        role: "Intermediate Trader",
        avatar: "SM",
        value: 48230,
        return: -1770,
        returnPercent: -8.3,
        trades: 31,
        winRate: 58,
        wins: 18,
        losses: 13,
        holdings: [
            { symbol: "AAPL", shares: 20, value: 3660, color: "#60A5FA" },
            { symbol: "AMZN", shares: 18, value: 2520, color: "#F472B6" },
            { symbol: "META", shares: 14, value: 4214, color: "#34D399" },
            { symbol: "NFLX", shares: 7, value: 2863, color: "#F87171" },
            { symbol: "DIS", shares: 25, value: 2275, color: "#A78BFA" },
        ],
        history: [50000, 49800, 49500, 48000, 48500, 49000, 48800, 47500, 48000, 48230],
    },
};

export function PortfolioComparisonClient() {
    const [timePeriod, setTimePeriod] = useState("1M");
    const [portfolios, setPortfolios] = useState<Record<string, Portfolio>>(MOCK_PORTFOLIOS);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        async function fetchPortfolios() {
            setLoading(true);
            try {
                // Simulate network latency
                await new Promise(resolve => setTimeout(resolve, 500));

                // Try fetch
                try {
                    // const data = await ApiClient.getPortfolios();
                    // if (data) setPortfolios(data);
                } catch (e) {
                    // Fallback
                }
            } catch (error) {
                console.error("Failed to fetch portfolios:", error);
            } finally {
                setLoading(false);
            }
        }
        fetchPortfolios();
    }, [timePeriod]);

    const p1 = portfolios.me || MOCK_PORTFOLIOS.me;
    const p2 = portfolios.friend || MOCK_PORTFOLIOS.friend;

    function formatCurrency(val: number) {
        return `$${val.toLocaleString()}`;
    }

    // Simple SVG Line Chart Component
    function ComparisonChart({ data1, data2 }: { data1: number[]; data2: number[] }) {
        const width = 800;
        const height = 300;
        const padding = 20;

        const min = Math.min(...data1, ...data2) * 0.95;
        const max = Math.max(...data1, ...data2) * 1.05;
        const range = max - min;

        const points1 = data1.map((val, i) => {
            const x = (i / (data1.length - 1)) * (width - padding * 2) + padding;
            const y = height - ((val - min) / range) * (height - padding * 2) - padding;
            return `${x},${y}`;
        }).join(" ");

        const points2 = data2.map((val, i) => {
            const x = (i / (data2.length - 1)) * (width - padding * 2) + padding;
            const y = height - ((val - min) / range) * (height - padding * 2) - padding;
            return `${x},${y}`;
        }).join(" ");

        return (
            <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full overflow-visible">
                {/* Grid lines */}
                {[0, 0.25, 0.5, 0.75, 1].map((tick) => (
                    <line
                        key={tick}
                        x1={padding}
                        y1={height - tick * (height - padding * 2) - padding}
                        x2={width - padding}
                        y2={height - tick * (height - padding * 2) - padding}
                        stroke="currentColor"
                        strokeOpacity="0.1"
                    />
                ))}

                {/* Lines */}
                <polyline
                    points={points1}
                    fill="none"
                    stroke="#6366f1"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
                <polyline
                    points={points2}
                    fill="none"
                    stroke="#ec4899"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </svg>
        );
    }

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-4xl font-semibold text-text-primary mb-2 flex items-center gap-3">
                    <BarChart3 className="h-10 w-10 text-accent-primary" />
                    Portfolio Comparison
                </h1>
                <p className="text-text-secondary">Compare your portfolio performance with friends</p>
            </div>

            {/* Portfolio Selectors */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* User Portfolio */}
                <div className="rounded-2xl border-2 border-accent-primary/50 bg-surface-card p-6">
                    <div className="text-xs font-bold text-text-muted uppercase tracking-wider mb-4">Your Portfolio</div>
                    <div className="flex items-center gap-4 mb-6">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg">
                            {p1.avatar}
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-text-primary">{p1.name}</h3>
                            <p className="text-sm text-text-muted">{p1.role}</p>
                        </div>
                    </div>
                    <Button className="w-full bg-transparent border border-outline/30 text-text-primary hover:bg-surface-muted/50">
                        <ArrowRightLeft className="mr-2 h-4 w-4" />
                        Change Portfolio
                    </Button>
                </div>

                {/* Friend Portfolio */}
                <div className="rounded-2xl border-2 border-pink-500/50 bg-surface-card p-6">
                    <div className="text-xs font-bold text-text-muted uppercase tracking-wider mb-4">Compare With</div>
                    <div className="flex items-center gap-4 mb-6">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-pink-500 to-rose-500 flex items-center justify-center text-white font-bold text-lg">
                            {p2.avatar}
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-text-primary">{p2.name}</h3>
                            <p className="text-sm text-text-muted">{p2.role}</p>
                        </div>
                    </div>
                    <Button className="w-full bg-transparent border border-outline/30 text-text-primary hover:bg-surface-muted/50">
                        <Users className="mr-2 h-4 w-4" />
                        Select Friend
                    </Button>
                </div>
            </div>

            {/* Key Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    {
                        label: "Portfolio Value",
                        v1: formatCurrency(p1.value),
                        v2: formatCurrency(p2.value),
                        c1: p1.returnPercent >= 0 ? "positive" : "negative",
                        c2: p2.returnPercent >= 0 ? "positive" : "negative",
                        sub1: `${p1.returnPercent > 0 ? "+" : ""}${p1.returnPercent}%`,
                        sub2: `${p2.returnPercent > 0 ? "+" : ""}${p2.returnPercent}%`
                    },
                    {
                        label: "Total Return",
                        v1: formatCurrency(p1.return),
                        v2: formatCurrency(p2.return),
                        c1: p1.return >= 0 ? "positive" : "negative",
                        c2: p2.return >= 0 ? "positive" : "negative"
                    },
                    {
                        label: "Total Trades",
                        v1: p1.trades,
                        v2: p2.trades,
                        c1: "neutral",
                        c2: "neutral"
                    },
                    {
                        label: "Win Rate",
                        v1: `${p1.winRate}%`,
                        v2: `${p2.winRate}%`,
                        c1: p1.winRate >= 50 ? "positive" : "negative",
                        c2: p2.winRate >= 50 ? "positive" : "negative",
                        sub1: `${p1.wins}/${p1.trades} wins`,
                        sub2: `${p2.wins}/${p2.trades} wins`
                    },
                ].map((stat, i) => (
                    <div key={i} className="rounded-2xl border border-outline/30 bg-surface-card p-6">
                        <div className="text-xs font-bold text-text-muted uppercase tracking-wider mb-4">{stat.label}</div>
                        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4">
                            <div className="text-center">
                                <div className="text-xl font-bold text-text-primary mb-1">{stat.v1}</div>
                                {stat.sub1 && (
                                    <div className={cn(
                                        "text-xs font-bold inline-flex items-center gap-1 px-2 py-0.5 rounded-md",
                                        stat.c1 === "positive" ? "bg-emerald-400/15 text-emerald-400" :
                                            stat.c1 === "negative" ? "bg-rose-400/15 text-rose-400" : "text-text-muted"
                                    )}>
                                        {stat.c1 === "positive" ? <TrendingUp className="h-3 w-3" /> :
                                            stat.c1 === "negative" ? <TrendingDown className="h-3 w-3" /> : null}
                                        {stat.sub1}
                                    </div>
                                )}
                            </div>
                            <div className="text-xs font-bold text-text-muted">VS</div>
                            <div className="text-center">
                                <div className="text-xl font-bold text-text-primary mb-1">{stat.v2}</div>
                                {stat.sub2 && (
                                    <div className={cn(
                                        "text-xs font-bold inline-flex items-center gap-1 px-2 py-0.5 rounded-md",
                                        stat.c2 === "positive" ? "bg-emerald-400/15 text-emerald-400" :
                                            stat.c2 === "negative" ? "bg-rose-400/15 text-rose-400" : "text-text-muted"
                                    )}>
                                        {stat.c2 === "positive" ? <TrendingUp className="h-3 w-3" /> :
                                            stat.c2 === "negative" ? <TrendingDown className="h-3 w-3" /> : null}
                                        {stat.sub2}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Chart */}
            <div className="rounded-2xl border border-outline/30 bg-surface-card p-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                    <h3 className="text-lg font-bold text-text-primary flex items-center gap-2">
                        <TrendingUp className="h-5 w-5 text-accent-primary" />
                        Performance Over Time
                    </h3>
                    <div className="flex gap-2 flex-wrap">
                        {["1D", "1W", "1M", "3M", "YTD", "1Y", "ALL"].map((period) => (
                            <button
                                key={period}
                                onClick={() => setTimePeriod(period)}
                                className={cn(
                                    "px-3 py-1.5 rounded-lg text-xs font-bold transition-all",
                                    timePeriod === period
                                        ? "bg-accent-primary text-white"
                                        : "bg-surface-muted text-text-secondary hover:bg-surface-muted/80"
                                )}
                            >
                                {period}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="h-[300px] w-full">
                    <ComparisonChart data1={p1.history} data2={p2.history} />
                </div>
                <div className="flex justify-center gap-6 mt-4">
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-indigo-500" />
                        <span className="text-sm font-medium text-text-secondary">Your Portfolio</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-pink-500" />
                        <span className="text-sm font-medium text-text-secondary">Sarah's Portfolio</span>
                    </div>
                </div>
            </div>

            {/* Holdings Comparison */}
            <div>
                <h3 className="text-xl font-bold text-text-primary mb-4 flex items-center gap-2">
                    <PieChart className="h-6 w-6 text-accent-primary" />
                    Current Holdings
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {[p1, p2].map((p, i) => (
                        <div key={p.id} className="rounded-2xl border border-outline/30 bg-surface-card p-6">
                            <div className="flex items-center gap-3 mb-6">
                                <div className={cn(
                                    "w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold",
                                    i === 0 ? "bg-indigo-500" : "bg-pink-500"
                                )}>
                                    {p.avatar}
                                </div>
                                <h4 className="font-bold text-text-primary">{i === 0 ? "Your Holdings" : `${p.name.split(' ')[0]}'s Holdings`}</h4>
                            </div>
                            <div className="space-y-3">
                                {p.holdings.map((h) => (
                                    <div key={h.symbol} className="flex items-center justify-between p-3 rounded-xl bg-surface-muted/50">
                                        <div className="flex items-center gap-3">
                                            <div className="w-1 h-8 rounded-full" style={{ backgroundColor: h.color }} />
                                            <div>
                                                <div className="font-bold text-text-primary">{h.symbol}</div>
                                                <div className="text-xs text-text-muted">{h.shares} shares</div>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <div className="font-bold text-text-primary">{formatCurrency(h.value)}</div>
                                            <div className="text-xs text-text-muted">
                                                {((h.value / p.value) * 100).toFixed(1)}%
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
