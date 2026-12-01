"use client";

import { Calculator, TrendingUp, PieChart, DollarSign, Percent, Coins, ArrowRight } from "lucide-react";
import Link from "next/link";
import type { Route } from "next";
import { LucideIcon } from "lucide-react";

interface QuickAction {
    title: string;
    description: string;
    href: Route;
    icon: LucideIcon;
    color: string;
}

const quickActions: QuickAction[] = [
    {
        title: "Compound Interest",
        description: "Calculate investment growth",
        href: "/calculators/core/compound-interest" as Route,
        icon: TrendingUp,
        color: "from-emerald-500/20 to-emerald-600/20",
    },
    {
        title: "ROI Calculator",
        description: "Measure returns",
        href: "/calculators/core/roi" as Route,
        icon: Percent,
        color: "from-blue-500/20 to-blue-600/20",
    },
    {
        title: "Position Sizing",
        description: "Risk management",
        href: "/calculators/risk/position-sizing" as Route,
        icon: PieChart,
        color: "from-amber-500/20 to-amber-600/20",
    },
    {
        title: "401(k) Growth",
        description: "Retirement planning",
        href: "/calculators/retire/401k-growth" as Route,
        icon: DollarSign,
        color: "from-purple-500/20 to-purple-600/20",
    },
    {
        title: "Dividend Yield",
        description: "Income analysis",
        href: "/calculators/stock/dividend-yield" as Route,
        icon: Coins,
        color: "from-rose-500/20 to-rose-600/20",
    },
    {
        title: "All Calculators",
        description: "View complete suite",
        href: "/calculators" as Route,
        icon: Calculator,
        color: "from-slate-500/20 to-slate-600/20",
    },
];

export function QuickActionsGrid() {
    return (
        <div className="rounded-2xl border border-outline/30 bg-surface-card p-6">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <Calculator className="h-5 w-5 text-accent-primary" />
                    <h3 className="text-lg font-semibold text-text-primary">Quick Calculators</h3>
                </div>
                <Link
                    href="/calculators"
                    className="text-sm font-medium text-accent-primary hover:text-accent-secondary transition-colors flex items-center gap-1"
                >
                    View all
                    <ArrowRight className="h-3 w-3" />
                </Link>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                {quickActions.map((action) => (
                    <Link
                        key={action.title}
                        href={action.href}
                        className="group relative overflow-hidden rounded-xl border border-outline/30 bg-surface-muted/50 p-4 hover:bg-surface-muted transition-all hover:scale-105 hover:shadow-lg"
                    >
                        <div className={`absolute inset-0 bg-gradient-to-br ${action.color} opacity-0 group-hover:opacity-100 transition-opacity`} />
                        <div className="relative z-10">
                            <action.icon className="h-6 w-6 text-accent-primary mb-2 group-hover:scale-110 transition-transform" />
                            <h4 className="text-sm font-semibold text-text-primary mb-1 line-clamp-1">
                                {action.title}
                            </h4>
                            <p className="text-xs text-text-muted line-clamp-2">
                                {action.description}
                            </p>
                        </div>
                    </Link>
                ))}
            </div>

            <div className="mt-4 pt-4 border-t border-outline/20">
                <p className="text-xs text-text-muted text-center">
                    All calculators now feature keyboard shortcuts (Ctrl+Enter) and calculation history
                </p>
            </div>
        </div>
    );
}
