"use client";

import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import { CrashActions } from "@/components/layout/crash-actions";
import { MessagePage } from "@/components/layout/message-page";
import "./globals.css";

/** Replaces the whole page, including the root layout, so it brings its own. */
export default function GlobalError() {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body className="font-sans antialiased">
        <title>Something went wrong — NEXORA</title>
        <MessagePage
          title="NEXORA stopped working"
          description="Try again first. If it keeps happening, resetting the demo data usually fixes it."
          actions={<CrashActions onRetry={() => window.location.reload()} />}
        />
      </body>
    </html>
  );
}
