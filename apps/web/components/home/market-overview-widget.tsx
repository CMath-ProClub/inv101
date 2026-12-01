"use client";

import { TrendingUp, TrendingDown, Activity } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "../../lib/utils";

interface MarketIndex {
    symbol: string;
    name: string;
    price: number;
    change: number;
    changePercent: number;
}

export function MarketOverviewWidget() {
    const [indices, setIndices] = useState<MarketIndex[]>([]);
    const [loading, setLoading] = useState(true);
    const [marketStatus, setMarketStatus] = useState<"open" | "closed">("closed");

    useEffect(() => {
        fetchMarketData();
        checkMarketStatus();

        // Refresh every 60 seconds
        const interval = setInterval(() => {
            fetchMarketData();
            checkMarketStatus();
        }, 60000);

        return () => clearInterval(interval);
    }, []);

    async function fetchMarketData() {
        try {
            // Try to fetch from backend API
            const response = await fetch("/api/market/indices");
            if (response.ok) {
                const data = await response.json();
                setIndices(data.indices || getMockData());
            } else {
                setIndices(getMockData());
            }
        } catch (error) {
            // Fallback to mock data
            setIndices(getMockData());
        } finally {
            setLoading(false);
        }
    }

    function checkMarketStatus() {
        const now = new Date();
        const day = now.getDay();
        const hour = now.getHours();
        const minute = now.getMinutes();
        const time = hour * 60 + minute;

        // Market hours: Mon-Fri, 9:30 AM - 4:00 PM ET
        const isWeekday = day >= 1 && day <= 5;
        const marketOpen = 9 * 60 + 30; // 9:30 AM
        const marketClose = 16 * 60; // 4:00 PM

        setMarketStatus(isWeekday && time >= marketOpen && time < marketClose ? "open" : "closed");
    }

    function getMockData(): MarketIndex[] {
        return [
            { symbol: "^GSPC", name: "S&P 500", price: 4783.45, change: 23.87, changePercent: 0.50 },
            { symbol: "^DJI", name: "Dow Jones", price: 37305.16, change: -45.23, changePercent: -0.12 },
            { symbol: "^IXIC", name: "NASDAQ", price: 14813.92, change: 156.37, changePercent: 1.07 },
        ];
    }

    if (loading) {
        return (
            <div className="rounded-2xl border border-outline/30 bg-surface-card p-6">
                <div className="flex items-center justify-between mb-4">
                    <div className="h-4 w-32 bg-surface-muted animate-pulse rounded" />
                    <div className="h-4 w-16 bg-surface-muted animate-pulse rounded" />
                </div>
                <div className="space-y-3">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="h-12 bg-surface-muted animate-pulse rounded" />
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="rounded-2xl border border-outline/30 bg-surface-card p-6">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <Activity className="h-5 w-5 text-accent-primary" />
                    <h3 className="text-lg font-semibold text-text-primary">Market Overview</h3>
                </div>
                <div className="flex items-center gap-2">
                    <div
                        className={cn(
                            "h-2 w-2 rounded-full",
                            marketStatus === "open" ? "bg-emerald-400 animate-pulse" : "bg-rose-400"
                        )}
                    />
                    <span className="text-xs font-medium text-text-muted uppercase tracking-wider">
                        {marketStatus === "open" ? "Live" : "Closed"}
                    </span>
                </div>
            </div>

            <div className="space-y-3">
                {indices.map((index) => (
                    <div
                        key={index.symbol}
                        className="flex items-center justify-between p-3 rounded-xl bg-surface-muted/50 hover:bg-surface-muted transition-colors"
                    >
                        <div className="flex-1">
                            <p className="text-sm font-semibold text-text-primary">{index.name}</p>
                            <p className="text-xs text-text-muted">{index.symbol}</p>
                        </div>
                        <div className="text-right">
                            <p className="text-sm font-semibold text-text-primary">
                                {index.price.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </p>
                            <div className="flex items-center gap-1 justify-end">
                                {index.change >= 0 ? (
                                    <TrendingUp className="h-3 w-3 text-emerald-400" />
                                ) : (
                                    <TrendingDown className="h-3 w-3 text-rose-400" />
                                )}
                                <span
                                    className={cn(
                                        "text-xs font-medium",
                                        index.change >= 0 ? "text-emerald-400" : "text-rose-400"
                                    )}
                                >
                                    {index.change >= 0 ? "+" : ""}
                                    {index.changePercent.toFixed(2)}%
                                </span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="mt-4 pt-4 border-t border-outline/20">
                <p className="text-xs text-text-muted text-center">
                    Data updates every 60 seconds • Last updated: {new Date().toLocaleTimeString()}
                </p>
            </div>
        </div>
    );
}
