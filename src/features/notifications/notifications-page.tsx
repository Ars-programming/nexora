"use client";

import { BellRing, CheckCheck } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button, EmptyState, Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui";
import { attempt } from "@/lib/attempt";
import { useToday } from "@/lib/hooks/use-now";
import { setQuery, useQuery } from "@/lib/hooks/use-query";
import { formatDue } from "@/lib/utils/format";
import { markAllNotificationsRead, useNotifications, useUnreadCount } from "@/stores";
import { groupByDay } from "./group-by-day";
import { NotificationItem } from "./notification-item";

export function NotificationsPage() {
  const today = useToday();
  const all = useNotifications();
  const unread = useUnreadCount();
  const view = useQuery("view");

  const tabs = [
    { value: "all", label: "All", items: all, empty: "Nothing has needed you yet." },
    {
      value: "unread",
      label: `Unread (${unread})`,
      items: all.filter(({ readAt }) => readAt === null),
      empty: "You’ve read everything.",
    },
    {
      value: "mentions",
      label: "Mentions",
      items: all.filter(({ type }) => type === "mentioned"),
      empty: "Nobody has mentioned you.",
    },
  ];
  const current = tabs.find(({ value }) => value === view) ?? tabs[0];

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="Notifications"
        description={unread > 0 ? `${unread} unread` : "You’re all caught up"}
        actions={
          <Button
            variant="secondary"
            disabled={unread === 0}
            onClick={() =>
              void attempt(markAllNotificationsRead, { success: "Everything is marked as read" })
            }
          >
            <CheckCheck aria-hidden="true" />
            Mark all read
          </Button>
        }
      />
      <Tabs
        value={current?.value}
        onValueChange={(value) => setQuery({ view: value === "all" ? null : value })}
      >
        <TabsList aria-label="Show">
          {tabs.map(({ value, label }) => (
            <TabsTrigger key={value} value={value}>
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
        {tabs.map(({ value, items, empty }) => (
          <TabsContent key={value} value={value}>
            {items.length > 0 ? (
              <div className="grid gap-6">
                {groupByDay(items).map((group) => (
                  <section key={group.day}>
                    <h2 className="mb-2 text-sm font-medium text-fg-muted">
                      {formatDue(group.day, today)}
                    </h2>
                    <ul className="grid gap-1">
                      {group.notifications.map((notification) => (
                        <NotificationItem key={notification.id} notification={notification} />
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
            ) : (
              <EmptyState icon={<BellRing />} title="All quiet" description={empty} />
            )}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
