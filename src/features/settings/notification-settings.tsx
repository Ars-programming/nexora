"use client";

import { Field, Switch } from "@/components/ui";
import { notificationTypeLabels } from "@/lib/domain/labels";
import { notificationTypes, type NotificationType } from "@/lib/schemas";
import { setNotificationPreference, usePreferencesStore } from "@/stores";
import { Section } from "./section";

const descriptions: Record<NotificationType, string> = {
  assigned: "Someone gives you a task.",
  mentioned: "Someone mentions you in a comment.",
  commented: "Someone comments on a task of yours.",
  "status-changed": "A task of yours moves to another column.",
  "due-soon": "A task of yours is nearly due.",
};

export function NotificationSettings() {
  const wanted = usePreferencesStore((state) => state.notifications);
  return (
    <Section
      title="Notifications"
      description="Anything you switch off is hidden, and comes back when you switch it on."
    >
      <div className="grid gap-5">
        {notificationTypes.map((type) => (
          <Field
            key={type}
            layout="inline"
            label={notificationTypeLabels[type]}
            description={descriptions[type]}
          >
            <Switch
              checked={wanted[type]}
              onCheckedChange={(isOn) => setNotificationPreference(type, isOn)}
            />
          </Field>
        ))}
      </div>
    </Section>
  );
}
