"use client";

import { useState, useEffect } from "react";
import { Trophy, TrendingUp, TrendingDown, BookOpen, Flame, DollarSign, BarChart3 } from "lucide-react";
import { cn } from "../../../lib/utils";
import { ApiClient } from "../../../lib/api-client";

interface LeaderboardEntry {
    rank: number;
    userId: string;
    username: string;
    displayName: string;
    badge: string;
    value: number;
    change: number;
    avatar: string;
    isCurrentUser?: boolean;
}

type LeaderboardCategory = "portfolio" | "returns" | "lessons" | "streak";
type TimeFilter = "today" | "week" | "month" | "all";

const MOCK_DATA: Record<LeaderboardCategory, LeaderboardEntry[]> = {
    portfolio: [
        { rank: 1, userId: "1", username: "emily_b", displayName: "Emily Brown", badge: "Elite Trader", value: 82450, change: 15.2, avatar: "EB" },
        { rank: 2, userId: "2", username: "mike_j", displayName: "Mike Johnson", badge: "Expert Investor", value: 67890, change: 8.7, avatar: "MJ" },
        { rank: 3, userId: "3", username: "david_w", displayName: "David Wilson", badge: "Advanced Trader", value: 58230, change: 12.1, avatar: "DW" },
        { rank: 4, userId: "4", username: "sarah_m", displayName: "Sarah Miller", badge: "Intermediate Trader", value: 52850, change: 8.3, avatar: "SM" },
        { rank: 5, userId: "current", username: "you", displayName: "You", badge: "Rookie Investor", value: 52450, change: 12.5, avatar: "CM", isCurrentUser: true },
        { rank: 6, userId: "6", username: "john_d", displayName: "John Doe", badge: "Advanced Trader", value: 48120, change: 5.2, avatar: "JD" },
        { rank: 7, userId: "7", username: "lisa_t", displayName: "Lisa Taylor", badge: "Intermediate Investor", value: 45670, change: -2.1, avatar: "LT" },
        { rank: 8, userId: "8", username: "tom_c", displayName: "Tom Chen", badge: "Beginner Trader", value: 42300, change: 3.8, avatar: "TC" },
    ],
    returns: [
        { rank: 1, userId: "5", username: "alex_r", displayName: "Alex Rodriguez", badge: "Growth Expert", value: 45.8, change: 5.2, avatar: "AR" },
        { rank: 2, userId: "current", username: "you", displayName: "You", badge: "Rookie Investor", value: 38.2, change: 12.5, avatar: "CM", isCurrentUser: true },
        { rank: 3, userId: "1", username: "emily_b", displayName: "Emily Brown", badge: "Elite Trader", value: 35.4, change: 8.1, avatar: "EB" },
    ],
    lessons: [
        { rank: 1, userId: "9", username: "scholar_1", displayName: "Knowledge Seeker", badge: "Learning Master", value: 156, change: 12, avatar: "KS" },
        { rank: 2, userId: "10", username: "student_pro", displayName: "Pro Student", badge: "Dedicated Learner", value: 142, change: 8, avatar: "PS" },
        { rank: 3, userId: "current", username: "you", displayName: "You", badge: "Rookie Investor", value: 89, change: 15, avatar: "CM", isCurrentUser: true },
    ],
    streak: [
        { rank: 1, userId: "11", username: "consistent", displayName: "Daily Grinder", badge: "Streak Champion", value: 127, change: 1, avatar: "DG" },
        { rank: 2, userId: "12", username: "dedicated", displayName: "Never Miss", badge: "Consistency King", value: 98, change: 1, avatar: "NM" },
        { rank: 3, userId: "current", username: "you", displayName: "You", badge: "Rookie Investor", value: 45, change: 1, avatar: "CM", isCurrentUser: true },
    ],
};

const AVATAR_GRADIENTS = [
    "linear-gradient(135deg, #fa709a 0%, #fee140 100%)",
    "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
    "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
    "linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)",
    "linear-gradient(135deg, #30cfd0 0%, #330867 100%)",
    "linear-gradient(135deg, #38f9d7 0%, #43e97b 100%)",
];

export function LeaderboardsClient() {
    const [category, setCategory] = useState<LeaderboardCategory>("portfolio");
    const [timeFilter, setTimeFilter] = useState<TimeFilter>("week");
    const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        async function fetchData() {
            setLoading(true);
            try {
                // Simulate network latency for realism
                await new Promise(resolve => setTimeout(resolve, 500));

                // Try to fetch from API, fallback to mock data if it fails (restricted environment)
                try {
                    // This call will likely fail in dev without backend, so we wrap it
                    // const data = await ApiClient.getLeaderboard(category, timeFilter);
                    // setLeaderboard(data);

                    // For prototype stability, we use MOCK_DATA but structured as an async load
                    setLeaderboard(MOCK_DATA[category]);
                } catch (e) {
                    setLeaderboard(MOCK_DATA[category]);
                }
            } catch (error) {
                console.error("Failed to fetch leaderboard:", error);
                setLeaderboard(MOCK_DATA[category]);
            } finally {
                setLoading(false);
            }
        }
        fetchData();
    }, [category, timeFilter]);

    function getValueLabel(cat: LeaderboardCategory): string {
        switch (cat) {
            case "portfolio": return "Portfolio Value";
            case "returns": return "Return %";
            case "lessons": return "Lessons";
            case "streak": return "Days";
        }
    }

    function formatValue(value: number, cat: LeaderboardCategory): string {
        switch (cat) {
            case "portfolio": return `$${value.toLocaleString()}`;
            case "returns": return `${value.toFixed(1)}%`;
            case "lessons": return value.toString();
            case "streak": return `${value} days`;
        }
    }

    function getGradient(index: number): string {
        return AVATAR_GRADIENTS[index % AVATAR_GRADIENTS.length];
    }

    const topThree = leaderboard.slice(0, 3);
    const rest = leaderboard.slice(3);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-4xl font-semibold text-text-primary mb-2 flex items-center gap-3">
                    <Trophy className="h-10 w-10 text-yellow-400" />
                    Leaderboards
                </h1>
                <p className="text-text-secondary">Compete with friends and climb the ranks!</p>
            </div>

            {/* Category Tabs */}
            <div className="flex gap-2 border-b border-outline/20 overflow-x-auto">
                {[
                    { id: "portfolio" as const, label: "💰 Portfolio Value", icon: DollarSign },
                    { id: "returns" as const, label: "📈 Best Returns", icon: TrendingUp },
                    { id: "lessons" as const, label: "📚 Lessons Completed", icon: BookOpen },
                    { id: "streak" as const, label: "🔥 Learning Streak", icon: Flame },
                ].map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setCategory(tab.id)}
                        className={cn(
                            "px-6 py-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap flex items-center gap-2",
                            category === tab.id
                                ? "border-accent-primary text-accent-primary"
                                : "border-transparent text-text-muted hover:text-text-primary"
                        )}
                    >
                        <tab.icon className="h-4 w-4" />
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Time Filters */}
            <div className="flex gap-2 flex-wrap">
                {[
                    { id: "today" as const, label: "Today" },
                    { id: "week" as const, label: "This Week" },
                    { id: "month" as const, label: "This Month" },
                    { id: "all" as const, label: "All Time" },
                ].map((filter) => (
                    <button
                        key={filter.id}
                        onClick={() => setTimeFilter(filter.id)}
                        className={cn(
                            "px-4 py-2 rounded-xl text-sm font-semibold transition-all",
                            timeFilter === filter.id
                                ? "bg-accent-primary text-white"
                                : "bg-surface-card border border-outline/30 text-text-primary hover:border-accent-primary"
                        )}
                    >
                        {filter.label}
                    </button>
                ))}
            </div>

            {/* Top 3 Podium */}
            {topThree.length >= 3 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
                    {/* Second Place */}
                    <div className="md:order-1 rounded-2xl border-2 border-slate-400 bg-gradient-to-br from-slate-400/10 to-surface-card p-6 text-center hover:transform hover:-translate-y-1 transition-all">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-slate-400 to-slate-600 flex items-center justify-center text-white text-xl font-black mx-auto mb-4">
                            2
                        </div>
                        <div
                            className="w-20 h-20 rounded-full flex items-center justify-center text-2xl font-bold text-white mx-auto mb-3 shadow-lg"
                            style={{ background: getGradient(1) }}
                        >
                            {topThree[1].avatar}
                        </div>
                        <h3 className="text-lg font-bold text-text-primary mb-1">{topThree[1].displayName}</h3>
                        <p className="text-xs text-text-muted mb-4">{topThree[1].badge}</p>
                        <div className="text-2xl font-black text-accent-primary">{formatValue(topThree[1].value, category)}</div>
                        <div className="text-xs text-text-muted mt-1">{getValueLabel(category)}</div>
                    </div>

                    {/* First Place */}
                    <div className="md:order-2 rounded-2xl border-2 border-yellow-400 bg-gradient-to-br from-yellow-400/10 to-surface-card p-6 text-center hover:transform hover:-translate-y-1 transition-all">
                        <div className="w-14 h-14 rounded-full bg-gradient-to-br from-yellow-400 to-yellow-600 flex items-center justify-center text-white text-2xl font-black mx-auto mb-4">
                            1
                        </div>
                        <div
                            className="w-24 h-24 rounded-full flex items-center justify-center text-3xl font-bold text-white mx-auto mb-3 shadow-xl"
                            style={{ background: getGradient(0) }}
                        >
                            {topThree[0].avatar}
                        </div>
                        <h3 className="text-xl font-bold text-text-primary mb-1">{topThree[0].displayName}</h3>
                        <p className="text-xs text-text-muted mb-4">{topThree[0].badge}</p>
                        <div className="text-3xl font-black text-accent-primary">{formatValue(topThree[0].value, category)}</div>
                        <div className="text-xs text-text-muted mt-1">{getValueLabel(category)}</div>
                    </div>

                    {/* Third Place */}
                    <div className="md:order-3 rounded-2xl border-2 border-amber-700 bg-gradient-to-br from-amber-700/10 to-surface-card p-6 text-center hover:transform hover:-translate-y-1 transition-all">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-700 to-amber-900 flex items-center justify-center text-white text-xl font-black mx-auto mb-4">
                            3
                        </div>
                        <div
                            className="w-20 h-20 rounded-full flex items-center justify-center text-2xl font-bold text-white mx-auto mb-3 shadow-lg"
                            style={{ background: getGradient(2) }}
                        >
                            {topThree[2].avatar}
                        </div>
                        <h3 className="text-lg font-bold text-text-primary mb-1">{topThree[2].displayName}</h3>
                        <p className="text-xs text-text-muted mb-4">{topThree[2].badge}</p>
                        <div className="text-2xl font-black text-accent-primary">{formatValue(topThree[2].value, category)}</div>
                        <div className="text-xs text-text-muted mt-1">{getValueLabel(category)}</div>
                    </div>
                </div>
            )}

            {/* Rest of Leaderboard */}
            {rest.length > 0 && (
                <div className="rounded-2xl border border-outline/30 bg-surface-card overflow-hidden">
                    {rest.map((entry, index) => (
                        <div
                            key={entry.userId}
                            className={cn(
                                "grid grid-cols-[60px_1fr_auto] gap-4 p-4 items-center border-b border-outline/20 last:border-b-0 transition-colors",
                                entry.isCurrentUser
                                    ? "bg-gradient-to-r from-accent-primary/10 to-transparent border-l-4 border-l-accent-primary"
                                    : "hover:bg-surface-muted/50"
                            )}
                        >
                            <div className={cn(
                                "text-2xl font-black text-center",
                                entry.isCurrentUser ? "text-accent-primary" : "text-text-muted"
                            )}>
                                {entry.rank}
                            </div>

                            <div className="flex items-center gap-3">
                                <div
                                    className="w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold text-white flex-shrink-0"
                                    style={{ background: getGradient(index + 3) }}
                                >
                                    {entry.avatar}
                                </div>
                                <div>
                                    <h4 className="font-bold text-text-primary">
                                        {entry.displayName}
                                        {entry.isCurrentUser && <span className="text-accent-primary ml-2">(You)</span>}
                                    </h4>
                                    <p className="text-sm text-text-muted">{entry.badge}</p>
                                </div>
                            </div>

                            <div className="text-right">
                                <div className="text-lg font-bold text-text-primary mb-1">
                                    {formatValue(entry.value, category)}
                                </div>
                                <span
                                    className={cn(
                                        "inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold",
                                        entry.change >= 0
                                            ? "bg-emerald-400/15 text-emerald-400"
                                            : "bg-rose-400/15 text-rose-400"
                                    )}
                                >
                                    {entry.change >= 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                                    {entry.change >= 0 ? "+" : ""}{entry.change.toFixed(1)}%
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
