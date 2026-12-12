"use client";

import { Download, RotateCcw, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { useShallow } from "zustand/react/shallow";
import { Button, ConfirmDialog, Field, Switch, toast } from "@/components/ui";
import { api, toApiError } from "@/lib/api";
import { attempt } from "@/lib/attempt";
import { networkSpeedLabels } from "@/lib/domain/labels";
import { useToday } from "@/lib/hooks/use-now";
import { networkSpeeds } from "@/lib/schemas";
import {
  exportWorkspace,
  importWorkspace,
  openDialog,
  updatePreferences,
  usePreferencesStore,
} from "@/stores";
import { Choices } from "./choices";
import { Section } from "./section";

export function DataSettings() {
  const { networkSpeed, simulateErrors } = usePreferencesStore(
    useShallow(({ networkSpeed, simulateErrors }) => ({ networkSpeed, simulateErrors })),
  );
  return (
    <div className="grid gap-4">
      <Section
        title="Your data"
        description="Everything stays in this browser. Nothing is ever sent anywhere."
      >
        <DataButtons />
      </Section>
      <Section
        title="Simulation"
        description="NEXORA has no server, so it pretends to. These show how the interface behaves on a real network."
      >
        <div className="grid gap-6">
          <Choices
            legend="Network speed"
            value={networkSpeed}
            options={networkSpeeds.map((value) => ({ value, label: networkSpeedLabels[value] }))}
            onChange={(next) => updatePreferences({ networkSpeed: next })}
          />
          <Field
            layout="inline"
            label="Make some requests fail"
            description="About one request in four. Watch changes undo themselves and offer to try again."
          >
            <Switch
              checked={simulateErrors}
              onCheckedChange={(isOn) => updatePreferences({ simulateErrors: isOn })}
            />
          </Field>
        </div>
      </Section>
    </div>
  );
}

function DataButtons() {
  const today = useToday();
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<{ name: string; text: string } | null>(null);
  const [isImporting, setIsImporting] = useState(false);

  const download = async () => {
    try {
      const url = URL.createObjectURL(
        new Blob([await exportWorkspace()], { type: "application/json" }),
      );
      const link = document.createElement("a");
      link.href = url;
      link.download = `nexora-${today}.json`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      toast.error(toApiError(error).message);
    }
  };

  const choose = async (chosen: File | undefined) => {
    if (!chosen) return;
    try {
      const text = await chosen.text();
      // Throws if the file is no good, before asking anything.
      api.workspace.readExport(text);
      setFile({ name: chosen.name, text });
    } catch (error) {
      toast.error(toApiError(error).message);
    }
  };

  const replace = async () => {
    if (!file) return;
    setIsImporting(true);
    await attempt(() => importWorkspace(file.text), { success: "Data imported" });
    setIsImporting(false);
    setFile(null);
  };

  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="secondary" onClick={() => void download()}>
        <Download aria-hidden="true" />
        Export
      </Button>
      <input
        ref={input}
        type="file"
        accept="application/json,.json"
        aria-label="Choose a file to import"
        tabIndex={-1}
        className="sr-only"
        onChange={(event) => {
          void choose(event.target.files?.[0]);
          // So that choosing the same file again counts as a change.
          event.target.value = "";
        }}
      />
      <Button variant="secondary" onClick={() => input.current?.click()}>
        <Upload aria-hidden="true" />
        Import
      </Button>
      <Button variant="secondary" onClick={() => openDialog({ type: "reset" })}>
        <RotateCcw aria-hidden="true" />
        Reset demo data
      </Button>
      <ConfirmDialog
        open={file !== null}
        onOpenChange={(open) => (open ? null : setFile(null))}
        title="Replace everything?"
        description={`${file?.name ?? "The file"} will take the place of every project, task, and comment here. Export first if you might want them back.`}
        action="Replace everything"
        loading={isImporting}
        onConfirm={() => void replace()}
      />
    </div>
  );
}
