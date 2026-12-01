"use client";

import { Target, Swords, TrendingUp, Award } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "../../lib/utils";

interface PerformanceMetrics {
    tradingBattles: {
        wins: number;
        losses: number;
        winRate: number;
        elo: number;
    };
    simulator: {
        totalRuns: number;
        avgReturn: number;
        bestReturn: number;
    };
    achievements: {
        total: number;
        recent: number;
    };
    calculatorUsage: {
        total: number;
        thisWeek: number;
    };
}

export function PerformanceMetricsCard() {
    const [metrics, setMetrics] = useState<PerformanceMetrics | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchMetrics();
    }, []);

    async function fetchMetrics() {
        try {
            const response = await fetch("/api/user/performance");
            if (response.ok) {
                const data = await response.json();
                setMetrics(data);
            } else {
                setMetrics(getMockMetrics());
            }
        } catch (error) {
            setMetrics(getMockMetrics());
        } finally {
            setLoading(false);
        }
    }

    function getMockMetrics(): PerformanceMetrics {
        return {
            tradingBattles: {
                wins: 23,
                losses: 17,
                winRate: 57.5,
                elo: 1450,
            },
            simulator: {
                totalRuns: 45,
                avgReturn: 8.3,
                bestReturn: 24.7,
            },
            achievements: {
                total: 28,
                recent: 3,
            },
            calculatorUsage: {
                total: 156,
                thisWeek: 12,
            },
        };
    }

    if (loading) {
        return (
            <div className="rounded-2xl border border-outline/30 bg-surface-card p-6">
                <div className="h-5 w-40 bg-surface-muted animate-pulse rounded mb-4" />
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="space-y-2">
                            <div className="h-4 bg-surface-muted animate-pulse rounded" />
                            <div className="h-8 bg-surface-muted animate-pulse rounded" />
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    if (!metrics) return null;

    return (
        <div className="rounded-2xl border border-outline/30 bg-surface-card p-6">
            <div className="flex items-center gap-2 mb-4">
                <Target className="h-5 w-5 text-accent-primary" />
                <h3 className="text-lg font-semibold text-text-primary">Performance Overview</h3>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {/* Trading Battles */}
                <div className="p-4 rounded-xl bg-surface-muted/50">
                    <div className="flex items-center gap-2 mb-2">
                        <Swords className="h-4 w-4 text-rose-400" />
                        <span className="text-xs font-semibold uppercase tracking-wider text-text-muted">Battles</span>
                    </div>
                    <p className="text-2xl font-bold text-text-primary mb-1">
                        {metrics.tradingBattles.wins}W - {metrics.tradingBattles.losses}L
                    </p>
                    <div className="flex items-center gap-2">
                        <span className={cn(
                            "text-sm font-medium",
                            metrics.tradingBattles.winRate >= 50 ? "text-emerald-400" : "text-rose-400"
                        )}>
                            {metrics.tradingBattles.winRate.toFixed(1)}% WR
                        </span>
                        <span className="text-xs text-text-muted">•</span>
                        <span className="text-xs text-text-muted">
                            ELO {metrics.tradingBattles.elo}
                        </span>
                    </div>
                </div>

                {/* Simulator */}
                <div className="p-4 rounded-xl bg-surface-muted/50">
                    <div className="flex items-center gap-2 mb-2">
                        <TrendingUp className="h-4 w-4 text-emerald-400" />
                        <span className="text-xs font-semibold uppercase tracking-wider text-text-muted">Simulator</span>
                    </div>
                    <p className="text-2xl font-bold text-text-primary mb-1">
                        {metrics.simulator.totalRuns}
                    </p>
                    <div className="flex items-center gap-2">
                        <span className={cn(
                            "text-sm font-medium",
                            metrics.simulator.avgReturn >= 0 ? "text-emerald-400" : "text-rose-400"
                        )}>
                            {metrics.simulator.avgReturn >= 0 ? "+" : ""}
                            {metrics.simulator.avgReturn.toFixed(1)}% avg
                        </span>
                    </div>
                </div>

                {/* Achievements */}
                <div className="p-4 rounded-xl bg-surface-muted/50">
                    <div className="flex items-center gap-2 mb-2">
                        <Award className="h-4 w-4 text-yellow-400" />
                        <span className="text-xs font-semibold uppercase tracking-wider text-text-muted">Achievements</span>
                    </div>
                    <p className="text-2xl font-bold text-text-primary mb-1">
                        {metrics.achievements.total}
                    </p>
                    {metrics.achievements.recent > 0 && (
                        <span className="text-sm font-medium text-accent-primary">
                            +{metrics.achievements.recent} new
                        </span>
                    )}
                </div>

                {/* Calculator Usage */}
                <div className="p-4 rounded-xl bg-surface-muted/50">
                    <div className="flex items-center gap-2 mb-2">
                        <Target className="h-4 w-4 text-blue-400" />
                        <span className="text-xs font-semibold uppercase tracking-wider text-text-muted">Calculations</span>
                    </div>
                    <p className="text-2xl font-bold text-text-primary mb-1">
                        {metrics.calculatorUsage.total}
                    </p>
                    <span className="text-sm font-medium text-text-muted">
                        {metrics.calculatorUsage.thisWeek} this week
                    </span>
                </div>
            </div>
        </div>
    );
}
