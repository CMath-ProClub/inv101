import { BattleHistoryClient } from "./battle-history-client";

export const metadata = {
    title: "Battle History | Investing 101",
    description: "View your trading battle history, wins, losses, and ELO progression",
};

export default function BattleHistoryPage() {
    return <BattleHistoryClient />;
}
