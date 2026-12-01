import { NotificationsClient } from "./notifications-client";

export const metadata = {
    title: "Notifications | Investing 101",
    description: "Stay updated with your battle results, achievements, and friend activity",
};

export default function NotificationsPage() {
    return <NotificationsClient />;
}
