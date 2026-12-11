import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { LogoMark } from "@/components/layout/logo-mark";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button } from "@/components/ui";

const stack = ["Next.js 16", "React 19", "TypeScript", "Tailwind CSS 4"];

export default function HomePage() {
  return (
    <div className="flex min-h-dvh flex-col glow">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gutter py-5">
        <div className="flex items-center gap-3">
          <LogoMark className="size-8" />
          <span className="text-base font-semibold tracking-[0.2em]">NEXORA</span>
        </div>
        <ThemeToggle />
      </header>

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center gutter py-16 text-center">
        <h1 className="text-[clamp(2.5rem,7vw,4.5rem)] leading-[1.05] font-semibold tracking-[-0.04em] text-balance">
          Project management, <span className="text-accent-fg">refined</span>.
        </h1>

        <p className="mt-6 max-w-xl text-lg text-pretty text-fg-muted">
          Projects, tasks, and team progress in one clear view.
        </p>

        <Button asChild size="lg" className="mt-9">
          <Link href="/dashboard">
            Open the workspace
            <ArrowRight aria-hidden="true" />
          </Link>
        </Button>

        <ul
          aria-label="Built with"
          className="mt-12 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-meta text-fg-subtle"
        >
          {stack.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
      </main>
    </div>
  );
}
