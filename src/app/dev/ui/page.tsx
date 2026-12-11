import type { Metadata } from "next";
import { Gallery } from "@/features/dev-gallery/gallery";

export const metadata: Metadata = {
  title: "UI kit — NEXORA",
  robots: { index: false, follow: false },
};

export default function UiKitPage() {
  return <Gallery />;
}
