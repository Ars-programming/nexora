"use client";

import { Bell } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button, IconButton, Popover, PopoverContent, PopoverTrigger } from "@/components/ui";
import { attempt } from "@/lib/attempt";
import { markAllNotificationsRead, useNotifications, useUnreadCount } from "@/stores";
import { NotificationItem } from "./notification-item";

export function NotificationsPopover() {
  const [isOpen, setIsOpen] = useState(false);
  const notifications = useNotifications();
  const unread = useUnreadCount();

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <IconButton
          aria-label={unread > 0 ? `Notifications, ${unread} unread` : "Notifications"}
          className="relative"
        >
          <Bell aria-hidden="true" />
          {unread > 0 ? (
            <span
              aria-hidden="true"
              className="absolute top-1.5 right-1.5 size-2 rounded-full bg-accent ring-2 ring-background"
            />
          ) : null}
        </IconButton>
      </PopoverTrigger>
      <PopoverContent align="end" aria-label="Notifications" className="w-88 p-0">
        <div className="flex h-12 items-center justify-between border-b border-border pr-2 pl-4">
          <p className="font-medium">Notifications</p>
          {unread > 0 ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => void attempt(markAllNotificationsRead)}
            >
              Mark all read
            </Button>
          ) : null}
        </div>
        {notifications.length > 0 ? (
          <ul
            className="relative grid max-h-96 gap-0.5 overflow-y-auto p-1"
            tabIndex={0}
            aria-label="Latest notifications"
          >
            {notifications.slice(0, 6).map((notification) => (
              <NotificationItem
                key={notification.id}
                notification={notification}
                isCompact
                onOpen={() => setIsOpen(false)}
              />
            ))}
          </ul>
        ) : (
          <p className="px-4 py-10 text-center text-fg-muted">You’re all caught up.</p>
        )}
        <div className="border-t border-border p-2">
          <Button asChild variant="ghost" size="sm" className="w-full">
            <Link href="/notifications" onClick={() => setIsOpen(false)}>
              See all notifications
            </Link>
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
