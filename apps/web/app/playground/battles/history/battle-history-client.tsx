"use client";

import { useState, useEffect } from "react";
import { Swords, Trophy, XCircle, MinusCircle, Calendar, Clock, TrendingUp, Filter } from "lucide-react";
import { cn } from "../../../../lib/utils";
import Link from "next/link";
import { Button } from "../../../../components/ui/button";
import { ApiClient } from "../../../../lib/api-client";

interface BattleRecord {
    id: string;
    opponent: {
        name: string;
        avatar: string;
        elo: number;
    };
    result: "win" | "loss" | "draw";
    mode: "sprint" | "standard" | "marathon";
    date: string;
    duration: string;
    eloChange: number;
    return: number;
    opponentReturn: number;
}

const MOCK_HISTORY: BattleRecord[] = [
    {
        id: "1",
        opponent: { name: "Mike Johnson", avatar: "MJ", elo: 1450 },
        result: "win",
        mode: "sprint",
        date: "2024-12-09T14:30:00",
        duration: "5m",
        eloChange: 25,
        return: 12.5,
        opponentReturn: 8.2,
    },
    {
        id: "2",
        opponent: { name: "Sarah Miller", avatar: "SM", elo: 1380 },
        result: "loss",
        mode: "standard",
        date: "2024-12-08T10:15:00",
        duration: "15m",
        eloChange: -18,
        return: -2.4,
        opponentReturn: 5.1,
    },
    {
        id: "3",
        opponent: { name: "David Wilson", avatar: "DW", elo: 1520 },
        result: "win",
        mode: "marathon",
        date: "2024-12-07T16:45:00",
        duration: "1h",
        eloChange: 32,
        return: 24.8,
        opponentReturn: 18.5,
    },
    {
        id: "4",
        opponent: { name: "Emily Brown", avatar: "EB", elo: 1600 },
        result: "loss",
        mode: "sprint",
        date: "2024-12-06T09:20:00",
        duration: "5m",
        eloChange: -12,
        return: 1.5,
        opponentReturn: 3.2,
    },
    {
        id: "5",
        opponent: { name: "Tom Chen", avatar: "TC", elo: 1250 },
        result: "draw",
        mode: "standard",
        date: "2024-12-05T11:30:00",
        duration: "15m",
        eloChange: 0,
        return: 4.2,
        opponentReturn: 4.2,
    },
];

export function BattleHistoryClient() {
    const [filterMode, setFilterMode] = useState<string>("all");
    const [filterResult, setFilterResult] = useState<string>("all");
    const [history, setHistory] = useState<BattleRecord[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        async function fetchData() {
            setLoading(true);
            try {
                // Simulate network latency
                await new Promise(resolve => setTimeout(resolve, 500));

                let data: BattleRecord[] = MOCK_HISTORY;

                // Try to fetch from API
                try {
                    // const apiData = await ApiClient.getBattleHistory({ mode: filterMode, result: filterResult });
                    // if (apiData) data = apiData;
                } catch (e) {
                    // Fallback to mock
                }

                // Client-side filtering of mock data (since API would handle this server-side)
                if (filterMode !== "all") {
                    data = data.filter(battle => battle.mode === filterMode);
                }

                if (filterResult !== "all") {
                    data = data.filter(battle => battle.result === filterResult);
                }

                setHistory(data);
            } catch (error) {
                console.error("Failed to fetch battle history:", error);
                setHistory([]);
            } finally {
                setLoading(false);
            }
        }

        fetchData();
    }, [filterMode, filterResult]);

    function formatDate(dateString: string) {
        const date = new Date(dateString);
        return new Intl.DateTimeFormat('en-US', {
            month: 'short',
            day: 'numeric',
            hour: 'numeric',
            minute: 'numeric'
        }).format(date);
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-4xl font-semibold text-text-primary mb-2 flex items-center gap-3">
                        <Swords className="h-10 w-10 text-rose-400" />
                        Battle History
                    </h1>
                    <p className="text-text-secondary">Review your past trading battles and performance</p>
                </div>
                <Link href="/playground/battles/matchmaking">
                    <Button className="bg-accent-primary hover:bg-accent-secondary text-white">
                        <Swords className="mr-2 h-4 w-4" />
                        New Battle
                    </Button>
                </Link>
            </div>

            {/* Filters */}
            <div className="rounded-2xl border border-outline/30 bg-surface-card p-4 flex flex-wrap gap-4 items-center">
                <div className="flex items-center gap-2 text-text-muted">
                    <Filter className="h-4 w-4" />
                    <span className="text-sm font-medium">Filters:</span>
                </div>

                <select
                    value={filterMode}
                    onChange={(e) => setFilterMode(e.target.value)}
                    aria-label="Filter by battle mode"
                    className="h-10 rounded-xl border border-outline/30 bg-surface-muted px-3 text-sm font-medium text-text-primary focus:outline-none focus:ring-2 focus:ring-accent-primary/50"
                >
                    <option value="all">All Modes</option>
                    <option value="sprint">⚡ Sprint</option>
                    <option value="standard">🎯 Standard</option>
                    <option value="marathon">🏃 Marathon</option>
                </select>

                <select
                    value={filterResult}
                    onChange={(e) => setFilterResult(e.target.value)}
                    aria-label="Filter by result"
                    className="h-10 rounded-xl border border-outline/30 bg-surface-muted px-3 text-sm font-medium text-text-primary focus:outline-none focus:ring-2 focus:ring-accent-primary/50"
                >
                    <option value="all">All Results</option>
                    <option value="win">Wins</option>
                    <option value="loss">Losses</option>
                    <option value="draw">Draws</option>
                </select>
            </div>

            {/* Battle List */}
            <div className="space-y-4">
                {history.length > 0 ? (
                    history.map((battle) => (
                        <div
                            key={battle.id}
                            className="group rounded-2xl border border-outline/30 bg-surface-card p-4 hover:border-accent-primary/50 transition-all hover:shadow-lg hover:shadow-accent-primary/5"
                        >
                            <div className="flex flex-col md:flex-row md:items-center gap-4">
                                {/* Result Badge */}
                                <div className="flex items-center justify-between md:justify-start md:w-32 gap-3">
                                    <div className={cn(
                                        "flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-bold uppercase tracking-wider",
                                        battle.result === "win" ? "bg-emerald-400/15 text-emerald-400" :
                                            battle.result === "loss" ? "bg-rose-400/15 text-rose-400" :
                                                "bg-yellow-400/15 text-yellow-400"
                                    )}>
                                        {battle.result === "win" ? <Trophy className="h-4 w-4" /> :
                                            battle.result === "loss" ? <XCircle className="h-4 w-4" /> :
                                                <MinusCircle className="h-4 w-4" />}
                                        {battle.result}
                                    </div>
                                    <span className={cn(
                                        "text-sm font-bold",
                                        battle.eloChange > 0 ? "text-emerald-400" :
                                            battle.eloChange < 0 ? "text-rose-400" : "text-text-muted"
                                    )}>
                                        {battle.eloChange > 0 ? "+" : ""}{battle.eloChange} ELO
                                    </span>
                                </div>

                                {/* Opponent Info */}
                                <div className="flex-1 flex items-center gap-3 border-t md:border-t-0 md:border-l border-outline/20 pt-3 md:pt-0 md:pl-4">
                                    <div className="h-10 w-10 rounded-full bg-surface-muted flex items-center justify-center text-sm font-bold text-text-secondary">
                                        {battle.opponent.avatar}
                                    </div>
                                    <div>
                                        <div className="font-semibold text-text-primary">vs {battle.opponent.name}</div>
                                        <div className="text-xs text-text-muted">ELO {battle.opponent.elo}</div>
                                    </div>
                                </div>

                                {/* Battle Details */}
                                <div className="grid grid-cols-2 md:flex items-center gap-4 md:gap-8 text-sm text-text-secondary border-t md:border-t-0 md:border-l border-outline/20 pt-3 md:pt-0 md:pl-4">
                                    <div className="flex items-center gap-2">
                                        <Calendar className="h-4 w-4 text-text-muted" />
                                        {formatDate(battle.date)}
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Clock className="h-4 w-4 text-text-muted" />
                                        {battle.duration} • <span className="capitalize">{battle.mode}</span>
                                    </div>
                                </div>

                                {/* Returns */}
                                <div className="flex items-center justify-end gap-4 border-t md:border-t-0 md:border-l border-outline/20 pt-3 md:pt-0 md:pl-4 min-w-[140px]">
                                    <div className="text-right">
                                        <div className={cn(
                                            "font-bold text-lg",
                                            battle.return >= 0 ? "text-emerald-400" : "text-rose-400"
                                        )}>
                                            {battle.return > 0 ? "+" : ""}{battle.return}%
                                        </div>
                                        <div className="text-xs text-text-muted">
                                            vs {battle.opponentReturn > 0 ? "+" : ""}{battle.opponentReturn}%
                                        </div>
                                    </div>
                                    <TrendingUp className={cn(
                                        "h-5 w-5",
                                        battle.return >= battle.opponentReturn ? "text-emerald-400" : "text-rose-400"
                                    )} />
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="text-center py-12 rounded-2xl border border-dashed border-outline/30 bg-surface-muted/30">
                        <Swords className="h-12 w-12 text-text-muted mx-auto mb-3" />
                        <h3 className="text-lg font-semibold text-text-primary mb-1">No battles found</h3>
                        <p className="text-text-secondary">Try adjusting your filters or start a new battle!</p>
                    </div>
                )}
            </div>
        </div>
    );
}
