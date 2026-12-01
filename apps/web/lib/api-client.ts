const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

export class ApiClient {
    private static async fetch<T>(endpoint: string, options?: RequestInit): Promise<T> {
        const url = `${API_BASE_URL}${endpoint}`;
        const headers = {
            "Content-Type": "application/json",
            ...options?.headers,
        };

        try {
            const response = await fetch(url, { ...options, headers, credentials: 'include' });

            if (!response.ok) {
                throw new Error(`API Error: ${response.status} ${response.statusText}`);
            }

            return response.json();
        } catch (error) {
            console.error(`Fetch error for ${endpoint}:`, error);
            throw error;
        }
    }

    static async getLeaderboard(category: string, timeFilter: string) {
        return this.fetch(`/leaderboard?category=${category}&time=${timeFilter}`);
    }

    static async getBattleHistory(filters?: { mode?: string; result?: string }) {
        const query = new URLSearchParams(filters as any).toString();
        return this.fetch(`/battles/history?${query}`);
    }

    static async getAchievements(userId?: string) {
        return this.fetch(`/achievements${userId ? `/${userId}` : ''}`);
    }

    static async matchOpponent(elo: number) {
        return this.fetch('/battles/matchmaking', {
            method: 'POST',
            body: JSON.stringify({ elo })
        });
    }
}
