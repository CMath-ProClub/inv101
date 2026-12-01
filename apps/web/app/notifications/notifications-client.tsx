"use client";

import { useState, useEffect } from "react";
import { Bell, Check, Settings, Users, Trophy, BookOpen, DollarSign, Info, X } from "lucide-react";
import { cn } from "../../lib/utils";
import { Button } from "../../components/ui/button";
import { ApiClient } from "../../lib/api-client";

type NotificationType = "friends" | "achievements" | "lessons" | "portfolio" | "system";

interface NotificationItem {
    id: string;
    type: NotificationType;
    title: string;
    message: string;
    time: string;
    unread: boolean;
    actions?: {
        label: string;
        onClick: () => void;
        variant?: "primary" | "secondary";
    }[];
}

const MOCK_NOTIFICATIONS: NotificationItem[] = [
    {
        id: "1",
        type: "friends",
        title: "New Friend Request",
        message: "Tom Chen sent you a friend request. Connect to compare portfolios and share strategies!",
        time: "5 minutes ago",
        unread: true,
        actions: [
            { label: "Accept", onClick: () => console.log("Accept"), variant: "primary" },
            { label: "Decline", onClick: () => console.log("Decline"), variant: "secondary" },
        ],
    },
    {
        id: "2",
        type: "achievements",
        title: "Achievement Unlocked!",
        message: "Congratulations! You've earned the \"Portfolio Pro\" badge for reaching $50,000 in portfolio value.",
        time: "1 hour ago",
        unread: true,
        actions: [
            { label: "View Badge", onClick: () => console.log("View Badge"), variant: "primary" },
        ],
    },
    {
        id: "3",
        type: "portfolio",
        title: "Portfolio Milestone Reached",
        message: "Your portfolio just crossed $50,000! That's a +12.5% gain this month. Keep up the great work!",
        time: "3 hours ago",
        unread: true,
        actions: [
            { label: "View Portfolio", onClick: () => console.log("View Portfolio"), variant: "primary" },
        ],
    },
    {
        id: "4",
        type: "lessons",
        title: "Lesson Completed",
        message: "You completed \"Understanding Stock Dividends\". Next up: Advanced Options Trading.",
        time: "5 hours ago",
        unread: false,
        actions: [
            { label: "Next Lesson", onClick: () => console.log("Next Lesson"), variant: "primary" },
        ],
    },
    {
        id: "5",
        type: "friends",
        title: "Friend Activity",
        message: "Sarah Miller completed 3 new lessons and earned the \"Knowledge Seeker\" badge!",
        time: "Yesterday",
        unread: false,
        actions: [
            { label: "View Profile", onClick: () => console.log("View Profile"), variant: "primary" },
        ],
    },
    {
        id: "6",
        type: "system",
        title: "New Features Available",
        message: "Check out our new Portfolio Comparison tool to see how you stack up against your friends!",
        time: "2 days ago",
        unread: false,
        actions: [
            { label: "Explore", onClick: () => console.log("Explore"), variant: "primary" },
        ],
    },
];

export function NotificationsClient() {
    const [filter, setFilter] = useState<NotificationType | "all">("all");
    const [notifications, setNotifications] = useState<NotificationItem[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        async function fetchNotifications() {
            setLoading(true);
            try {
                // Simulate network latency
                await new Promise(resolve => setTimeout(resolve, 500));

                // Try fetch
                try {
                    // const data = await ApiClient.getNotifications();
                    // setNotifications(data);
                    setNotifications(MOCK_NOTIFICATIONS);
                } catch (e) {
                    setNotifications(MOCK_NOTIFICATIONS);
                }
            } catch (error) {
                console.error("Failed to fetch notifications:", error);
                setNotifications(MOCK_NOTIFICATIONS);
            } finally {
                setLoading(false);
            }
        }
        fetchNotifications();
    }, []);

    const filteredNotifications = filter === "all"
        ? notifications
        : notifications.filter(n => n.type === filter);

    const unreadCount = notifications.filter(n => n.unread).length;

    function markAllRead() {
        setNotifications(notifications.map(n => ({ ...n, unread: false })));
    }

    function markRead(id: string) {
        setNotifications(notifications.map(n =>
            n.id === id ? { ...n, unread: false } : n
        ));
    }

    function removeNotification(id: string) {
        setNotifications(notifications.filter(n => n.id !== id));
    }

    function getIcon(type: NotificationType) {
        switch (type) {
            case "friends": return <Users className="h-5 w-5 text-white" />;
            case "achievements": return <Trophy className="h-5 w-5 text-white" />;
            case "lessons": return <BookOpen className="h-5 w-5 text-white" />;
            case "portfolio": return <DollarSign className="h-5 w-5 text-white" />;
            case "system": return <Info className="h-5 w-5 text-white" />;
        }
    }

    function getIconBackground(type: NotificationType) {
        switch (type) {
            case "friends": return "bg-gradient-to-br from-emerald-400 to-emerald-600";
            case "achievements": return "bg-gradient-to-br from-yellow-400 to-yellow-600";
            case "lessons": return "bg-gradient-to-br from-blue-500 to-indigo-600";
            case "portfolio": return "bg-gradient-to-br from-pink-500 to-rose-600";
            case "system": return "bg-gradient-to-br from-sky-400 to-cyan-600";
        }
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-4xl font-semibold text-text-primary mb-2 flex items-center gap-3">
                        <Bell className="h-10 w-10 text-accent-primary" />
                        Notifications
                    </h1>
                    <p className="text-text-secondary">Stay updated with your progress and friend activity</p>
                </div>
                <div className="flex gap-2">
                    <Button
                        onClick={markAllRead}
                        disabled={unreadCount === 0}
                        className="bg-transparent border border-outline/30 text-text-primary hover:bg-surface-muted/50"
                    >
                        <Check className="mr-2 h-4 w-4" />
                        Mark All Read
                    </Button>
                    <Button className="bg-transparent border border-outline/30 text-text-primary hover:bg-surface-muted/50">
                        <Settings className="mr-2 h-4 w-4" />
                        Settings
                    </Button>
                </div>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-2">
                {[
                    { id: "all", label: "All", count: notifications.length },
                    { id: "friends", label: "Friends", count: notifications.filter(n => n.type === "friends").length },
                    { id: "achievements", label: "Achievements", count: notifications.filter(n => n.type === "achievements").length },
                    { id: "lessons", label: "Lessons", count: notifications.filter(n => n.type === "lessons").length },
                    { id: "portfolio", label: "Portfolio", count: notifications.filter(n => n.type === "portfolio").length },
                ].map((f) => (
                    <button
                        key={f.id}
                        onClick={() => setFilter(f.id as any)}
                        className={cn(
                            "px-4 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-2",
                            filter === f.id
                                ? "bg-accent-primary text-white"
                                : "bg-surface-card border border-outline/30 text-text-primary hover:border-accent-primary"
                        )}
                    >
                        {f.label}
                        <span className={cn(
                            "px-1.5 py-0.5 rounded-md text-xs",
                            filter === f.id ? "bg-white/20" : "bg-surface-muted"
                        )}>
                            {f.count}
                        </span>
                    </button>
                ))}
            </div>

            {/* Notifications List */}
            <div className="space-y-3">
                {filteredNotifications.length > 0 ? (
                    filteredNotifications.map((notification) => (
                        <div
                            key={notification.id}
                            onClick={() => markRead(notification.id)}
                            className={cn(
                                "group relative rounded-2xl border p-4 transition-all cursor-pointer",
                                notification.unread
                                    ? "bg-surface-card border-accent-primary/50 shadow-sm"
                                    : "bg-surface-card/50 border-outline/20 hover:bg-surface-card"
                            )}
                        >
                            {notification.unread && (
                                <div className="absolute top-4 right-4 w-2.5 h-2.5 rounded-full bg-accent-primary animate-pulse" />
                            )}

                            <div className="flex gap-4">
                                {/* Icon */}
                                <div className={cn(
                                    "w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 shadow-lg",
                                    getIconBackground(notification.type)
                                )}>
                                    {getIcon(notification.type)}
                                </div>

                                {/* Content */}
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-start mb-1">
                                        <h4 className={cn(
                                            "font-semibold text-lg",
                                            notification.unread ? "text-text-primary" : "text-text-secondary"
                                        )}>
                                            {notification.title}
                                        </h4>
                                        <span className="text-xs text-text-muted whitespace-nowrap ml-4 pr-4">
                                            {notification.time}
                                        </span>
                                    </div>

                                    <p className="text-text-secondary text-sm mb-3 leading-relaxed">
                                        {notification.message}
                                    </p>

                                    {notification.actions && notification.actions.length > 0 && (
                                        <div className="flex gap-2">
                                            {notification.actions.map((action, i) => (
                                                <Button
                                                    key={i}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        action.onClick();
                                                    }}
                                                    className={cn(
                                                        "h-8 text-xs",
                                                        action.variant === "primary"
                                                            ? "bg-accent-primary hover:bg-accent-secondary"
                                                            : "bg-transparent border border-outline/30 hover:bg-surface-muted/50"
                                                    )}
                                                >
                                                    {action.label}
                                                </Button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="text-center py-12 rounded-2xl border border-dashed border-outline/30 bg-surface-muted/30">
                        <Bell className="h-12 w-12 text-text-muted mx-auto mb-3" />
                        <h3 className="text-lg font-semibold text-text-primary mb-1">No notifications</h3>
                        <p className="text-text-secondary">You're all caught up!</p>
                    </div>
                )}
            </div>
        </div>
    );
}
