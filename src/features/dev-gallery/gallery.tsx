import { ControlsSections } from "./controls";
import { DataSections } from "./data-display";
import { FeedbackSections } from "./feedback";
import { FoundationSections } from "./foundations";
import { GalleryHeader } from "./gallery-header";
import { OverlaySection } from "./overlays";

export function Gallery() {
  return (
    <div className="min-h-dvh">
      <GalleryHeader />
      <main className="mx-auto max-w-5xl gutter pb-24">
        <div className="py-14">
          <h1 className="text-3xl font-semibold tracking-[-0.04em]">Nexora Iris</h1>
          <p className="mt-3 max-w-xl text-md text-pretty text-fg-muted">
            The design system behind NEXORA: warm paper and cool ink by day, blue graphite by night,
            and one confident accent.
          </p>
        </div>
        <FoundationSections />
        <ControlsSections />
        <OverlaySection />
        <DataSections />
        <FeedbackSections />
      </main>
    </div>
  );
}
