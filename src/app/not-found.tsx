import type { Metadata } from "next";
import Link from "next/link";
import { MessagePage } from "@/components/layout/message-page";
import { Button } from "@/components/ui";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <MessagePage
      code="404"
      title="This page doesn’t exist"
      description="The link may be old, or the address may have a typo."
      actions={
        <>
          <Button asChild>
            <Link href="/dashboard">Open the dashboard</Link>
          </Button>
          <Button asChild variant="secondary">
            <Link href="/">Go home</Link>
          </Button>
        </>
      }
    />
  );
}
