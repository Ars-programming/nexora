import {
  ArrowRight,
  CalendarDays,
  Command,
  LayoutDashboard,
  Palette,
  SquareKanban,
  Users,
} from "lucide-react";
import Image, { type ImageProps } from "next/image";
import Link from "next/link";
import { LogoMark } from "@/components/layout/logo-mark";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button } from "@/components/ui";
import { cn } from "@/lib/utils/cn";
import dashboardDark from "../../docs/screenshots/dashboard-dark.png";
import dashboardLight from "../../docs/screenshots/dashboard-light.png";

const features = [
  {
    icon: LayoutDashboard,
    title: "See where things stand",
    text: "Progress, workload, and what’s overdue, on one dashboard. Every number leads to the tasks behind it.",
  },
  {
    icon: SquareKanban,
    title: "Move work along",
    text: "Drag tasks across a board by mouse, touch, or keyboard. Changes show at once, and can be undone.",
  },
  {
    icon: CalendarDays,
    title: "Plan by date",
    text: "A month or a week at a time. Drag a task to another day to reschedule it.",
  },
  {
    icon: Users,
    title: "Know who has room",
    text: "Everyone’s open tasks, local time, and projects, so work goes to the right person.",
  },
  {
    icon: Command,
    title: "Keep your hands on the keys",
    text: "Press Ctrl K to find or do anything. Every feature works without a mouse.",
  },
  {
    icon: Palette,
    title: "Make it yours",
    text: "Light and dark themes, five accent colors, two densities, and less motion if you prefer.",
  },
];

const stack = ["Next.js 16", "React 19", "TypeScript", "Tailwind CSS 4"];

export default function HomePage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between gutter py-5">
        <div className="flex items-center gap-3">
          <LogoMark className="size-8" />
          <span className="text-base font-semibold tracking-[0.2em]">NEXORA</span>
        </div>
        <ThemeToggle />
      </header>

      <main className="flex-1">
        <section className="-mt-19 glow pt-19">
          <div className="mx-auto flex max-w-6xl flex-col items-center gutter pt-16 pb-20 text-center md:pt-24">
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
            <p className="mt-4 text-sm text-fg-muted">No sign-up. It opens with demo data.</p>

            <div className="mt-16 w-full overflow-hidden rounded-lg border border-border shadow-lg">
              <Screenshot src={dashboardLight} className="dark:hidden" />
              <Screenshot src={dashboardDark} className="hidden dark:block" />
            </div>
          </div>
        </section>

        <section aria-labelledby="features" className="mx-auto max-w-6xl gutter py-16 md:py-24">
          <h2 id="features" className="max-w-xl text-2xl font-semibold text-balance md:text-3xl">
            Everything a team needs, and nothing in the way
          </h2>
          <ul className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(({ icon: Icon, title, text }) => (
              <li key={title}>
                <span className="grid size-10 place-items-center rounded-md bg-accent-soft text-accent-fg">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <h3 className="mt-4 text-md font-semibold">{title}</h3>
                <p className="mt-1.5 text-pretty text-fg-muted">{text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="border-t border-border bg-surface-1">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 gutter py-14 md:flex-row md:items-center">
            <div>
              <h2 className="text-xl font-semibold">Have a look around</h2>
              <p className="mt-2 text-fg-muted">
                Change anything you like. It stays in your browser, and you can reset it any time.
              </p>
            </div>
            <Button asChild size="lg" variant="secondary">
              <Link href="/projects">Explore the projects</Link>
            </Button>
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-3 gutter py-6 text-sm text-fg-muted">
          <p>A portfolio project. The people and companies in it are made up.</p>
          <ul aria-label="Built with" className="flex flex-wrap gap-x-5 gap-y-1">
            {stack.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        </div>
      </footer>
    </div>
  );
}

/** There is one for each theme. The browser only downloads the one it shows. */
function Screenshot({ src, className }: Pick<ImageProps, "src"> & { className: string }) {
  return (
    <Image
      src={src}
      alt="The NEXORA dashboard, with charts of work done, tasks by status, and workload"
      width={1440}
      height={900}
      sizes="(min-width: 1152px) 1088px, 94vw"
      className={cn("h-auto w-full", className)}
    />
  );
}
