"use client";

import { Trophy, Zap, TrendingUp, Award } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "../../lib/utils";

interface UserStats {
    xp: number;
    level: number;
    nextLevelXp: number;
    leagueTier: string;
    energy: number;
    maxEnergy: number;
    recentAchievements: number;
}

const leagueTiers = {
    "bullish-bronze": { name: "Bullish Bronze", color: "from-amber-600 to-amber-800" },
    "silver-surge": { name: "Silver Surge", color: "from-slate-400 to-slate-600" },
    "golden-gains": { name: "Golden Gains", color: "from-yellow-400 to-yellow-600" },
    "platinum-portfolio": { name: "Platinum Portfolio", color: "from-cyan-400 to-cyan-600" },
    "diamond-diversified": { name: "Diamond Diversified", color: "from-blue-400 to-blue-600" },
    "wall-street-official": { name: "Wall Street Official", color: "from-purple-400 to-purple-600" },
};

export function UserStatsCard() {
    const [stats, setStats] = useState<UserStats | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchUserStats();
    }, []);

    async function fetchUserStats() {
        try {
            // Try to fetch from backend API
            const response = await fetch("/api/user/stats");
            if (response.ok) {
                const data = await response.json();
                setStats(data);
            } else {
                setStats(getMockStats());
            }
        } catch (error) {
            // Fallback to mock data
            setStats(getMockStats());
        } finally {
            setLoading(false);
        }
    }

    function getMockStats(): UserStats {
        return {
            xp: 2450,
            level: 12,
            nextLevelXp: 3000,
            leagueTier: "silver-surge",
            energy: 85,
            maxEnergy: 100,
            recentAchievements: 3,
        };
    }

    if (loading) {
        return (
            <div className="rounded-2xl border border-outline/30 bg-surface-card p-6">
                <div className="space-y-4">
                    <div className="h-6 w-32 bg-surface-muted animate-pulse rounded" />
                    <div className="h-12 bg-surface-muted animate-pulse rounded" />
                    <div className="h-8 bg-surface-muted animate-pulse rounded" />
                </div>
            </div>
        );
    }

    if (!stats) return null;

    const xpProgress = (stats.xp / stats.nextLevelXp) * 100;
    const energyProgress = (stats.energy / stats.maxEnergy) * 100;
    const leagueInfo = leagueTiers[stats.leagueTier as keyof typeof leagueTiers] || leagueTiers["bullish-bronze"];

    return (
        <div className="rounded-2xl border border-outline/30 bg-surface-card p-6">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <Trophy className="h-5 w-5 text-accent-primary" />
                    <h3 className="text-lg font-semibold text-text-primary">Your Progress</h3>
                </div>
                <div className={cn(
                    "px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r text-white",
                    leagueInfo.color
                )}>
                    {leagueInfo.name}
                </div>
            </div>

            {/* Level and XP */}
            <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                        <span className="text-2xl font-bold text-accent-primary">Level {stats.level}</span>
                        <TrendingUp className="h-4 w-4 text-emerald-400" />
                    </div>
                    <span className="text-sm text-text-muted">
                        {stats.xp.toLocaleString()} / {stats.nextLevelXp.toLocaleString()} XP
                    </span>
                </div>
                <div className="h-3 bg-surface-muted rounded-full overflow-hidden">
                    <div
                        className="h-full bg-gradient-to-r from-accent-primary to-accent-secondary transition-all duration-500"
                        style={{ width: `${xpProgress}%` }}
                    />
                </div>
                <p className="text-xs text-text-muted mt-1">
                    {(stats.nextLevelXp - stats.xp).toLocaleString()} XP to next level
                </p>
            </div>

            {/* Energy */}
            <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                        <Zap className="h-4 w-4 text-yellow-400" />
                        <span className="text-sm font-semibold text-text-primary">Energy</span>
                    </div>
                    <span className="text-sm text-text-muted">
                        {stats.energy} / {stats.maxEnergy}
                    </span>
                </div>
                <div className="h-2 bg-surface-muted rounded-full overflow-hidden">
                    <div
                        className={cn(
                            "h-full transition-all duration-500",
                            energyProgress > 50 ? "bg-emerald-400" : energyProgress > 25 ? "bg-yellow-400" : "bg-rose-400"
                        )}
                        style={{ width: `${energyProgress}%` }}
                    />
                </div>
            </div>

            {/* Recent Achievements */}
            {stats.recentAchievements > 0 && (
                <div className="flex items-center gap-2 p-3 rounded-xl bg-accent-primary/10 border border-accent-primary/20">
                    <Award className="h-5 w-5 text-accent-primary" />
                    <div className="flex-1">
                        <p className="text-sm font-semibold text-text-primary">
                            {stats.recentAchievements} New Achievement{stats.recentAchievements > 1 ? "s" : ""}!
                        </p>
                        <p className="text-xs text-text-muted">Check your achievements page</p>
                    </div>
                </div>
            )}
        </div>
    );
}
