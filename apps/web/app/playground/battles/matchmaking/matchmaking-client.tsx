"use client";

import { useState, useEffect } from "react";
import { Swords, Users, Shield, Zap, Trophy, Timer } from "lucide-react";
import { cn } from "../../../../lib/utils";
import { Button } from "../../../../components/ui/button";

export function MatchmakingClient() {
    const [status, setStatus] = useState<"idle" | "searching" | "found">("idle");
    const [searchTime, setSearchTime] = useState(0);

    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (status === "searching") {
            interval = setInterval(() => {
                setSearchTime((prev) => prev + 1);
                // Simulate finding a match after 3 seconds
                if (searchTime > 2) {
                    setStatus("found");
                }
            }, 1000);
        } else {
            setSearchTime(0);
        }
        return () => clearInterval(interval);
    }, [status, searchTime]);

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            {/* Header */}
            <div className="text-center">
                <h1 className="text-4xl font-semibold text-text-primary mb-2 flex items-center justify-center gap-3">
                    <Swords className="h-10 w-10 text-accent-primary" />
                    Trading Battle Arena
                </h1>
                <p className="text-text-secondary text-lg">
                    Challenge other investors to real-time trading competitions
                </p>
            </div>

            {/* Battle Modes */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                    {
                        title: "Sprint Battle",
                        icon: Zap,
                        duration: "5 Minutes",
                        description: "Fast-paced trading action. Highest return wins.",
                        color: "text-yellow-400",
                        bg: "bg-yellow-400/10",
                        border: "border-yellow-400/20"
                    },
                    {
                        title: "Standard Duel",
                        icon: Swords,
                        duration: "15 Minutes",
                        description: "Balanced timeframe for strategic moves.",
                        color: "text-blue-400",
                        bg: "bg-blue-400/10",
                        border: "border-blue-400/20"
                    },
                    {
                        title: "Marathon",
                        icon: Trophy,
                        duration: "1 Hour",
                        description: "Long-term strategy test. Sustainable gains.",
                        color: "text-purple-400",
                        bg: "bg-purple-400/10",
                        border: "border-purple-400/20"
                    }
                ].map((mode) => (
                    <button
                        key={mode.title}
                        onClick={() => setStatus("searching")}
                        disabled={status !== "idle"}
                        className={cn(
                            "relative group p-6 rounded-2xl border transition-all text-left h-full",
                            mode.bg, mode.border,
                            status !== "idle" && "opacity-50 cursor-not-allowed"
                        )}
                    >
                        <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110", "bg-surface-card")}>
                            <mode.icon className={cn("h-6 w-6", mode.color)} />
                        </div>
                        <h3 className="text-xl font-bold text-text-primary mb-1">{mode.title}</h3>
                        <div className="flex items-center gap-2 text-sm text-text-secondary mb-3">
                            <Timer className="h-4 w-4" />
                            {mode.duration}
                        </div>
                        <p className="text-sm text-text-muted">{mode.description}</p>
                    </button>
                ))}
            </div>

            {/* Searching State */}
            {status !== "idle" && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="max-w-md w-full bg-surface-card rounded-3xl border border-outline/30 p-8 text-center relative overflow-hidden">
                        {status === "searching" ? (
                            <>
                                <div className="w-20 h-20 mx-auto mb-6 relative">
                                    <div className="absolute inset-0 rounded-full border-4 border-accent-primary/30 animate-ping" />
                                    <div className="absolute inset-0 rounded-full border-4 border-t-accent-primary animate-spin" />
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <Users className="h-8 w-8 text-accent-primary" />
                                    </div>
                                </div>
                                <h2 className="text-2xl font-bold text-text-primary mb-2">Finding Opponent...</h2>
                                <p className="text-text-secondary mb-6">Matching based on Elo rating</p>
                                <div className="inline-block px-4 py-2 rounded-full bg-surface-muted text-sm font-mono text-text-muted">
                                    {Math.floor(searchTime / 60)}:{(searchTime % 60).toString().padStart(2, '0')}
                                </div>
                                <Button
                                    onClick={() => setStatus("idle")}
                                    className="mt-8 w-full bg-transparent border border-outline/30 text-text-primary hover:bg-surface-muted/50"
                                >
                                    Cancel Search
                                </Button>
                            </>
                        ) : (
                            <>
                                <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-emerald-400/20 flex items-center justify-center animate-bounce">
                                    <Swords className="h-10 w-10 text-emerald-400" />
                                </div>
                                <h2 className="text-2xl font-bold text-text-primary mb-2">Match Found!</h2>
                                <p className="text-text-secondary mb-8">Starting battle vs <span className="font-bold text-white">Sarah Miller</span></p>
                                <Button
                                    className="w-full bg-accent-primary hover:bg-accent-secondary text-white"
                                    onClick={() => setStatus("idle")}
                                >
                                    Enter Arena
                                </Button>
                            </>
                        )}
                    </div>
                </div>
            )}

            {/* Recent Activity */}
            <div className="rounded-2xl border border-outline/30 bg-surface-card p-6">
                <h3 className="text-lg font-bold text-text-primary mb-4 flex items-center gap-2">
                    <Shield className="h-5 w-5 text-accent-primary" />
                    Active Battles
                </h3>
                <div className="text-center py-8 text-text-muted">
                    No active battles. Start one above!
                </div>
            </div>
        </div>
    );
}
