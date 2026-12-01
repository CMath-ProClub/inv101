"use client";

import { useState, useEffect } from "react";
import { Trophy, Lock, Star, Medal, Target, Zap, BookOpen, TrendingUp, Shield } from "lucide-react";
import { cn } from "../../../lib/utils";
import { Progress } from "../../../components/ui/progress";
import { ApiClient } from "../../../lib/api-client";

interface Achievement {
    id: string;
    title: string;
    description: string;
    icon: any;
    category: "learning" | "trading" | "social" | "mastery";
    progress: number;
    maxProgress: number;
    unlocked: boolean;
    unlockedDate?: string;
    xpReward: number;
    rarity: "common" | "rare" | "epic" | "legendary";
}

const MOCK_ACHIEVEMENTS: Achievement[] = [
    {
        id: "1",
        title: "First Steps",
        description: "Complete your first lesson",
        icon: BookOpen,
        category: "learning",
        progress: 1,
        maxProgress: 1,
        unlocked: true,
        unlockedDate: "2024-11-15",
        xpReward: 100,
        rarity: "common",
    },
    {
        id: "2",
        title: "Knowledge Seeker",
        description: "Complete 10 lessons",
        icon: BookOpen,
        category: "learning",
        progress: 8,
        maxProgress: 10,
        unlocked: false,
        xpReward: 500,
        rarity: "rare",
    },
    {
        id: "3",
        title: "Market Participant",
        description: "Make your first trade in the simulator",
        icon: TrendingUp,
        category: "trading",
        progress: 1,
        maxProgress: 1,
        unlocked: true,
        unlockedDate: "2024-11-20",
        xpReward: 150,
        rarity: "common",
    },
    {
        id: "4",
        title: "Portfolio Pro",
        description: "Reach $50,000 portfolio value",
        icon: Target,
        category: "trading",
        progress: 52450,
        maxProgress: 50000,
        unlocked: true,
        unlockedDate: "2024-12-05",
        xpReward: 1000,
        rarity: "epic",
    },
    {
        id: "5",
        title: "Diversified",
        description: "Hold stocks from 5 different sectors",
        icon: Shield,
        category: "trading",
        progress: 3,
        maxProgress: 5,
        unlocked: false,
        xpReward: 300,
        rarity: "rare",
    },
    {
        id: "6",
        title: "Social Butterfly",
        description: "Add 5 friends",
        icon: Medal,
        category: "social",
        progress: 2,
        maxProgress: 5,
        unlocked: false,
        xpReward: 200,
        rarity: "common",
    },
    {
        id: "7",
        title: "Streak Master",
        description: "Maintain a 7-day learning streak",
        icon: Zap,
        category: "mastery",
        progress: 4,
        maxProgress: 7,
        unlocked: false,
        xpReward: 750,
        rarity: "epic",
    },
    {
        id: "8",
        title: "Legendary Trader",
        description: "Achieve 100% return on a single trade",
        icon: Trophy,
        category: "mastery",
        progress: 45,
        maxProgress: 100,
        unlocked: false,
        xpReward: 2000,
        rarity: "legendary",
    },
];

export function AchievementsClient() {
    const [filter, setFilter] = useState<string>("all");
    const [achievements, setAchievements] = useState<Achievement[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchAchievements() {
            setLoading(true);
            try {
                // Simulate network latency
                await new Promise(resolve => setTimeout(resolve, 500));

                // Try fetch
                try {
                    // const data = await ApiClient.getAchievements();
                    // if (data) setAchievements(data);
                    // else setAchievements(MOCK_ACHIEVEMENTS);
                    setAchievements(MOCK_ACHIEVEMENTS);
                } catch (e) {
                    setAchievements(MOCK_ACHIEVEMENTS);
                }
            } catch (error) {
                console.error("Failed to fetch achievements:", error);
                setAchievements(MOCK_ACHIEVEMENTS);
            } finally {
                setLoading(false);
            }
        }
        fetchAchievements();
    }, []);

    const filteredAchievements = filter === "all"
        ? achievements
        : achievements.filter(a => a.category === filter);

    const totalXP = achievements.reduce((acc, curr) => curr.unlocked ? acc + curr.xpReward : acc, 0);
    const unlockedCount = achievements.filter(a => a.unlocked).length;

    function getRarityColor(rarity: string) {
        switch (rarity) {
            case "common": return "text-slate-400 bg-slate-400/10 border-slate-400/20";
            case "rare": return "text-blue-400 bg-blue-400/10 border-blue-400/20";
            case "epic": return "text-purple-400 bg-purple-400/10 border-purple-400/20";
            case "legendary": return "text-yellow-400 bg-yellow-400/10 border-yellow-400/20";
            default: return "text-slate-400";
        }
    }

    function getRarityGradient(rarity: string) {
        switch (rarity) {
            case "common": return "from-slate-400 to-slate-600";
            case "rare": return "from-blue-400 to-indigo-500";
            case "epic": return "from-purple-400 to-fuchsia-500";
            case "legendary": return "from-yellow-400 to-amber-500";
            default: return "from-slate-400 to-slate-600";
        }
    }

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-semibold text-text-primary mb-2 flex items-center gap-3">
                        <Trophy className="h-10 w-10 text-yellow-400" />
                        Achievements
                    </h1>
                    <p className="text-text-secondary">Track your progress and earn badges</p>
                </div>

                <div className="flex gap-4">
                    <div className="rounded-2xl bg-surface-card border border-outline/30 p-4 min-w-[140px]">
                        <div className="text-xs font-bold text-text-muted uppercase tracking-wider mb-1">Total XP</div>
                        <div className="text-2xl font-black text-accent-primary">{totalXP.toLocaleString()}</div>
                    </div>
                    <div className="rounded-2xl bg-surface-card border border-outline/30 p-4 min-w-[140px]">
                        <div className="text-xs font-bold text-text-muted uppercase tracking-wider mb-1">Unlocked</div>
                        <div className="text-2xl font-black text-emerald-400">
                            {unlockedCount} <span className="text-sm text-text-muted font-normal">/ {MOCK_ACHIEVEMENTS.length}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="flex gap-2 overflow-x-auto pb-2">
                {[
                    { id: "all", label: "All" },
                    { id: "learning", label: "Learning" },
                    { id: "trading", label: "Trading" },
                    { id: "social", label: "Social" },
                    { id: "mastery", label: "Mastery" },
                ].map((f) => (
                    <button
                        key={f.id}
                        onClick={() => setFilter(f.id)}
                        className={cn(
                            "px-4 py-2 rounded-xl text-sm font-semibold transition-all whitespace-nowrap",
                            filter === f.id
                                ? "bg-accent-primary text-white"
                                : "bg-surface-card border border-outline/30 text-text-primary hover:border-accent-primary"
                        )}
                    >
                        {f.label}
                    </button>
                ))}
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredAchievements.map((achievement) => (
                    <div
                        key={achievement.id}
                        className={cn(
                            "relative rounded-2xl border p-6 transition-all group",
                            achievement.unlocked
                                ? "bg-surface-card border-outline/30 hover:border-accent-primary/50"
                                : "bg-surface-muted/30 border-outline/10 opacity-75 hover:opacity-100"
                        )}
                    >
                        {/* Rarity Badge */}
                        <div className={cn(
                            "absolute top-4 right-4 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border",
                            getRarityColor(achievement.rarity)
                        )}>
                            {achievement.rarity}
                        </div>

                        <div className="flex items-start gap-4 mb-4">
                            <div className={cn(
                                "w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg transition-transform group-hover:scale-110",
                                achievement.unlocked
                                    ? `bg-gradient-to-br ${getRarityGradient(achievement.rarity)} text-white`
                                    : "bg-surface-muted text-text-muted"
                            )}>
                                {achievement.unlocked ? (
                                    <achievement.icon className="h-7 w-7" />
                                ) : (
                                    <Lock className="h-6 w-6" />
                                )}
                            </div>
                            <div>
                                <h3 className={cn(
                                    "font-bold text-lg mb-1",
                                    achievement.unlocked ? "text-text-primary" : "text-text-secondary"
                                )}>
                                    {achievement.title}
                                </h3>
                                <div className="flex items-center gap-1 text-xs font-bold text-accent-primary">
                                    <Star className="h-3 w-3 fill-current" />
                                    {achievement.xpReward} XP
                                </div>
                            </div>
                        </div>

                        <p className="text-sm text-text-secondary mb-4 min-h-[40px]">
                            {achievement.description}
                        </p>

                        <div className="space-y-2">
                            <div className="flex justify-between text-xs font-medium text-text-muted">
                                <span>Progress</span>
                                <span>{Math.min(achievement.progress, achievement.maxProgress)} / {achievement.maxProgress}</span>
                            </div>
                            <Progress
                                value={(achievement.progress / achievement.maxProgress) * 100}
                                className="h-2"
                            />
                        </div>

                        {achievement.unlocked && achievement.unlockedDate && (
                            <div className="mt-4 pt-4 border-t border-outline/10 text-xs text-text-muted text-center">
                                Unlocked on {new Date(achievement.unlockedDate).toLocaleDateString()}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
