"use client";

import { useTheme } from "next-themes";
import { useShallow } from "zustand/react/shallow";
import { Field, Switch } from "@/components/ui";
import { themes } from "@/features/shell/user-menu";
import { accents } from "@/lib/design/accents";
import { densityLabels } from "@/lib/domain/labels";
import { useMounted } from "@/lib/hooks/use-mounted";
import { densities } from "@/lib/schemas";
import { updatePreferences, usePreferencesStore } from "@/stores";
import { Choices } from "./choices";
import { Section } from "./section";

export function AppearanceSettings() {
  const isMounted = useMounted();
  const { theme, setTheme } = useTheme();
  const { accent, density, reduceMotion } = usePreferencesStore(
    useShallow(({ accent, density, reduceMotion }) => ({ accent, density, reduceMotion })),
  );

  return (
    <div className="grid gap-4">
      <Section title="Appearance" description="Saved in this browser.">
        <div className="grid gap-6">
          <Choices
            legend="Theme"
            value={isMounted ? theme : undefined}
            options={themes.map(({ value, label, icon: Icon }) => ({
              value: value as string,
              label,
              icon: <Icon aria-hidden="true" />,
            }))}
            onChange={setTheme}
          />
          <Choices
            legend="Accent color"
            value={accent}
            options={accents.map(({ name, label, swatch }) => ({
              value: name,
              label,
              icon: (
                <span
                  aria-hidden="true"
                  className="size-3.5 rounded-full"
                  style={{ backgroundColor: swatch }}
                />
              ),
            }))}
            onChange={(next) => updatePreferences({ accent: next })}
          />
          <Choices
            legend="Density"
            value={density}
            options={densities.map((value) => ({ value, label: densityLabels[value] }))}
            onChange={(next) => updatePreferences({ density: next })}
          />
        </div>
      </Section>
      <Section title="Motion">
        <Field
          layout="inline"
          label="Reduce motion"
          description="Turns animation off. If your device already asks for less motion, NEXORA listens either way."
        >
          <Switch
            checked={reduceMotion}
            onCheckedChange={(isOn) => updatePreferences({ reduceMotion: isOn })}
          />
        </Field>
      </Section>
    </div>
  );
}
