"use client";

import { Star, ArrowRight, X } from "lucide-react";
import { useState, useEffect } from "react";
import { cn } from "../../lib/utils";
import Link from "next/link";
import type { Route } from "next";

interface PlacementData {
    skillLevel: "new" | "beginner" | "intermediate" | "advanced" | "expert";
    elo: number | null;
    recommendedSection: "lessons" | "simulator" | "profile" | null;
}

const skillLevelConfig = {
    new: {
        label: "New Investor",
        color: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300",
        description: "Welcome! Start with the basics",
    },
    beginner: {
        label: "Beginner",
        color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
        description: "Building your foundation",
    },
    intermediate: {
        label: "Intermediate",
        color: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300",
        description: "Expanding your knowledge",
    },
    advanced: {
        label: "Advanced",
        color: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
        description: "Mastering the markets",
    },
    expert: {
        label: "Expert",
        color: "bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-300",
        description: "Market veteran",
    },
};

const recommendedLinks = {
    lessons: { href: "/lessons" as Route, label: "Start Learning" },
    simulator: { href: "/playground/simulator" as Route, label: "Try Simulator" },
    profile: { href: "/profile/friends" as Route, label: "Connect with Others" },
};

export function PlacementSummaryBanner() {
    const [placement, setPlacement] = useState<PlacementData | null>(null);
    const [dismissed, setDismissed] = useState(false);

    useEffect(() => {
        // Check if banner was previously dismissed
        const wasDismissed = localStorage.getItem("inv101_placementBannerDismissed");
        if (wasDismissed === "true") {
            setDismissed(true);
            return;
        }

        // Load placement data from localStorage
        const skillLevel = localStorage.getItem("inv101_skillLevel") as PlacementData["skillLevel"] | null;
        const elo = localStorage.getItem("inv101_elo");
        const recommendedSection = localStorage.getItem("inv101_recommendedSection") as PlacementData["recommendedSection"];

        if (skillLevel || elo) {
            setPlacement({
                skillLevel: skillLevel || "beginner",
                elo: elo ? Number(elo) : null,
                recommendedSection,
            });
        }
    }, []);

    function handleDismiss() {
        setDismissed(true);
        localStorage.setItem("inv101_placementBannerDismissed", "true");
    }

    if (dismissed || !placement) return null;

    const config = skillLevelConfig[placement.skillLevel];
    const recommendedLink = placement.recommendedSection ? recommendedLinks[placement.recommendedSection] : null;

    return (
        <div className="rounded-2xl border border-accent-primary/30 bg-gradient-to-r from-accent-primary/10 to-accent-secondary/10 p-4 shadow-sm">
            <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 flex-1">
                    <div className={cn(
                        "inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold",
                        config.color
                    )}>
                        <Star className="h-4 w-4" />
                        {config.label}
                    </div>

                    {placement.elo && (
                        <>
                            <div className="text-text-muted">•</div>
                            <div className="text-sm text-text-primary font-medium">
                                ELO: {placement.elo}
                            </div>
                        </>
                    )}

                    <div className="hidden md:block text-text-muted">•</div>
                    <div className="hidden md:block text-sm text-text-secondary">
                        {config.description}
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    {recommendedLink && (
                        <Link
                            href={recommendedLink.href}
                            className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-accent-primary text-white text-sm font-medium hover:bg-accent-secondary transition-colors"
                        >
                            {recommendedLink.label}
                            <ArrowRight className="h-4 w-4" />
                        </Link>
                    )}

                    <button
                        onClick={handleDismiss}
                        className="p-2 rounded-full hover:bg-surface-muted transition-colors"
                        aria-label="Dismiss placement summary"
                    >
                        <X className="h-4 w-4 text-text-muted" />
                    </button>
                </div>
            </div>
        </div>
    );
}
