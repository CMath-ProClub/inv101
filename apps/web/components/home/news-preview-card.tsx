"use client";

import { Newspaper, ExternalLink, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "../../lib/utils";

interface NewsArticle {
    title: string;
    source: string;
    url: string;
    publishedAt: string;
    description?: string;
}

export function NewsPreviewCard() {
    const [articles, setArticles] = useState<NewsArticle[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        fetchNews();
    }, []);

    async function fetchNews() {
        try {
            const response = await fetch("/api/news/latest?limit=4");
            if (response.ok) {
                const data = await response.json();
                setArticles(data.articles || getMockNews());
            } else {
                setArticles(getMockNews());
            }
        } catch (error) {
            setArticles(getMockNews());
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }

    function handleRefresh() {
        setRefreshing(true);
        fetchNews();
    }

    function getMockNews(): NewsArticle[] {
        return [
            {
                title: "Fed Signals Potential Rate Cuts in 2024",
                source: "Financial Times",
                url: "#",
                publishedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
                description: "Federal Reserve officials hint at possible interest rate reductions next year.",
            },
            {
                title: "Tech Stocks Rally on AI Optimism",
                source: "Bloomberg",
                url: "#",
                publishedAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
                description: "Major technology companies see gains amid artificial intelligence developments.",
            },
            {
                title: "Oil Prices Surge on Supply Concerns",
                source: "Reuters",
                url: "#",
                publishedAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
                description: "Crude oil futures climb as geopolitical tensions affect global supply.",
            },
            {
                title: "Housing Market Shows Signs of Recovery",
                source: "CNBC",
                url: "#",
                publishedAt: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
                description: "New data suggests stabilization in residential real estate sector.",
            },
        ];
    }

    function getTimeAgo(dateString: string): string {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMins / 60);
        const diffDays = Math.floor(diffHours / 24);

        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        return `${diffDays}d ago`;
    }

    if (loading) {
        return (
            <div className="rounded-2xl border border-outline/30 bg-surface-card p-6">
                <div className="flex items-center justify-between mb-4">
                    <div className="h-5 w-32 bg-surface-muted animate-pulse rounded" />
                    <div className="h-8 w-8 bg-surface-muted animate-pulse rounded-full" />
                </div>
                <div className="space-y-3">
                    {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="space-y-2">
                            <div className="h-4 bg-surface-muted animate-pulse rounded w-full" />
                            <div className="h-3 bg-surface-muted animate-pulse rounded w-3/4" />
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="rounded-2xl border border-outline/30 bg-surface-card p-6">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <Newspaper className="h-5 w-5 text-accent-primary" />
                    <h3 className="text-lg font-semibold text-text-primary">Market News</h3>
                </div>
                <button
                    onClick={handleRefresh}
                    disabled={refreshing}
                    className={cn(
                        "p-2 rounded-full hover:bg-surface-muted transition-colors",
                        refreshing && "animate-spin"
                    )}
                    aria-label="Refresh news"
                >
                    <RefreshCw className="h-4 w-4 text-text-muted" />
                </button>
            </div>

            <div className="space-y-3">
                {articles.map((article, index) => (
                    <a
                        key={index}
                        href={article.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block p-3 rounded-xl bg-surface-muted/50 hover:bg-surface-muted transition-colors group"
                    >
                        <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 min-w-0">
                                <h4 className="text-sm font-semibold text-text-primary line-clamp-2 group-hover:text-accent-primary transition-colors">
                                    {article.title}
                                </h4>
                                <div className="flex items-center gap-2 mt-1">
                                    <span className="text-xs text-text-muted">{article.source}</span>
                                    <span className="text-xs text-text-muted">•</span>
                                    <span className="text-xs text-text-muted">{getTimeAgo(article.publishedAt)}</span>
                                </div>
                            </div>
                            <ExternalLink className="h-4 w-4 text-text-muted flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                    </a>
                ))}
            </div>

            <div className="mt-4 pt-4 border-t border-outline/20">
                <a
                    href="/market#news"
                    className="text-sm font-medium text-accent-primary hover:text-accent-secondary transition-colors flex items-center justify-center gap-1"
                >
                    View all news
                    <ExternalLink className="h-3 w-3" />
                </a>
            </div>
        </div>
    );
}
