import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Providers } from "./providers";
import "./globals.css";

export const metadata: Metadata = {
  // Links in previews need a full address. Set this where the site is hosted.
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: { default: "NEXORA — Project management, refined", template: "%s — NEXORA" },
  openGraph: { type: "website", siteName: "NEXORA" },
  twitter: { card: "summary_large_image" },
  description:
    "NEXORA is a project management workspace that brings projects, tasks, and team progress into one clear view.",
};

// Runs before the first paint, so a saved accent never flashes the default one.
const applySavedLook = `try{var p=JSON.parse(localStorage.getItem("nexora:preferences")).state;if(typeof p.accent=="string")document.documentElement.dataset.accent=p.accent;if(typeof p.density=="string")document.documentElement.dataset.density=p.density;if(p.reduceMotion===true)document.documentElement.dataset.motion="reduced"}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // next-themes sets the theme class before hydration, hence suppressHydrationWarning.
    <html
      lang="en"
      className={`${GeistSans.variable} ${GeistMono.variable}`}
      suppressHydrationWarning
    >
      <body className="font-sans antialiased">
        <script dangerouslySetInnerHTML={{ __html: applySavedLook }} />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
