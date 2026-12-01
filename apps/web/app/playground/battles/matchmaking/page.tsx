import { MatchmakingClient } from "./matchmaking-client";

export const metadata = {
    title: "Matchmaking | Investing 101",
    description: "Find an opponent and start a trading battle",
};

export default function MatchmakingPage() {
    return <MatchmakingClient />;
}
