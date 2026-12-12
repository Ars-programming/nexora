import { defineConfig, devices, type Project } from "@playwright/test";

// Not 3000, so that the tests never run against a development server by mistake.
const port = 3200;
const baseURL = `http://localhost:${port}`;

// Chromium by default. BROWSERS=chromium,firefox,webkit runs the others too, once installed.
const browsers = (process.env.BROWSERS ?? "chromium").split(",").map((name) => name.trim());
const desktop = { width: 1440, height: 900 };
const phone = { width: 375, height: 812 };

const projects: { browser: string; project: Project }[] = [
  {
    browser: "chromium",
    project: { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: desktop } },
  },
  {
    browser: "chromium",
    project: { name: "mobile", use: { ...devices["Pixel 7"], viewport: phone } },
  },
  {
    browser: "firefox",
    project: { name: "firefox", use: { ...devices["Desktop Firefox"], viewport: desktop } },
  },
  {
    browser: "webkit",
    project: { name: "webkit", use: { ...devices["Desktop Safari"], viewport: desktop } },
  },
  {
    browser: "webkit",
    project: { name: "webkit-mobile", use: { ...devices["iPhone 13"], viewport: phone } },
  },
];

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  workers: process.env.CI ? undefined : "75%",
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  // On CI, failures also show up as notes on the commit.
  reporter: [
    ["list"],
    ["html", { open: "never" }],
    ...(process.env.CI ? [["github"] as const] : []),
  ],
  use: {
    baseURL,
    trace: "on-first-retry",
  },
  projects: projects
    .filter(({ browser }) => browsers.includes(browser))
    .map(({ project }) => project),
  webServer: {
    command: `npm run build && npm run start -- -p ${port}`,
    url: baseURL,
    reuseExistingServer: false,
    timeout: 180_000,
  },
});
