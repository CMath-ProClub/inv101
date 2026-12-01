import { LeaderboardsClient } from "./leaderboards-client";

export const metadata = {
    title: "Leaderboards | Investing 101",
    description: "Compete with friends and climb the ranks across portfolio value, returns, lessons, and streaks",
};

export default function LeaderboardsPage() {
    return <LeaderboardsClient />;
}
