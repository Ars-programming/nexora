import type {
  ProjectColor,
  ProjectHealth,
  ProjectStatus,
  TaskLabel,
  TaskPriority,
  TaskStatus,
} from "@/lib/schemas";
import type { MemberKey } from "./members";

type TaskDetails = {
  description?: string;
  /** Subtask titles. An "x " in front marks one as done. */
  subtasks?: string[];
};

export type TaskSeed = TaskDetails & {
  status: TaskStatus;
  title: string;
  assignee: MemberKey | null;
  /** Days from today. */
  due: number | null;
  priority: TaskPriority;
  estimate: number;
  labels: TaskLabel[];
};

export type ProjectSeed = {
  key: string;
  name: string;
  description: string;
  status: ProjectStatus;
  health: ProjectHealth;
  color: ProjectColor;
  lead: MemberKey;
  members: MemberKey[];
  /** Days from today. */
  created: number;
  start: number;
  due: number;
  tasks: TaskSeed[];
};

const scheduled =
  (status: TaskStatus) =>
  (
    title: string,
    assignee: MemberKey | null,
    due: number | null,
    priority: TaskPriority,
    estimate: number,
    labels: TaskLabel[],
    details: TaskDetails = {},
  ): TaskSeed => ({ status, title, assignee, due, priority, estimate, labels, ...details });

const done = scheduled("done");
const review = scheduled("in-review");
const doing = scheduled("in-progress");
const todo = scheduled("todo");
const idea = scheduled("backlog");

export const projectSeeds: ProjectSeed[] = [
  {
    key: "CHK",
    name: "Checkout redesign",
    description:
      "Cut checkout from five steps to two and let returning customers pay in two taps. Success is a completion rate above 72%.",
    status: "active",
    health: "on-track",
    color: "chart-1",
    lead: "amara",
    members: ["amara", "maya", "elena", "tomas", "jonas", "priya", "samuel", "daniel"],
    created: -75,
    start: -68,
    due: 24,
    tasks: [
      done("Map the current checkout funnel", "amara", -58, "high", 3, ["research", "data"], {
        description:
          "Find where people leave between cart and confirmation, split by device and payment method.",
      }),
      done("Interview eight customers who abandoned carts", "elena", -52, "high", 5, ["research"]),
      done("Agree on the two-step flow", "maya", -46, "urgent", 2, ["design"]),
      done("Prototype the express payment sheet", "elena", -38, "high", 5, ["design"], {
        subtasks: ["x Saved card", "x Digital wallet", "x Declined payment"],
      }),
      done("Write microcopy for payment errors", "tomas", -31, "medium", 2, ["content"], {
        description: "Every error says what happened and what to do next. No codes.",
      }),
      done("Build the address form", "jonas", -26, "high", 5, ["frontend", "accessibility"]),
      done("Add idempotency keys to the payment API", "priya", -21, "urgent", 5, [
        "backend",
        "security",
      ]),
      done("Fix the double charge on slow connections", "samuel", -15, "urgent", 3, [
        "backend",
        "bug",
      ]),
      done("Autofill addresses from postal codes", "jonas", -9, "medium", 3, ["frontend"]),
      done("Test checkout with a screen reader", "daniel", -4, "high", 3, ["qa", "accessibility"]),
      review("Show delivery dates before payment", "jonas", 1, "high", 3, ["frontend"], {
        description:
          "Customers ask support about delivery more than anything else. Show the date range under each shipping option.",
      }),
      review("Retry failed wallet payments", "samuel", 2, "urgent", 5, ["backend"]),
      review("Rewrite the order confirmation email", "tomas", 3, "medium", 2, ["content"]),
      doing("Build the express payment sheet", "jonas", 5, "urgent", 8, ["frontend"], {
        description: "The two-tap path for returning customers. Opens from the product page.",
        subtasks: [
          "x Sheet layout",
          "x Saved cards",
          "Digital wallets",
          "Declined payment recovery",
        ],
      }),
      doing("Save cards for returning customers", "priya", 4, "high", 8, ["backend", "security"]),
      doing("Set up the rollout experiment", "amara", -1, "high", 3, ["data"], {
        description: "10% of traffic first, then 50%. Stop if completion drops by two points.",
      }),
      todo("Load test checkout for launch day", "daniel", 9, "high", 5, ["qa", "performance"]),
      todo("Design the empty cart", "elena", 8, "low", 2, ["design"]),
      todo("Translate checkout into Spanish and German", "tomas", 13, "medium", 5, ["content"]),
      todo("Review launch metrics with the team", "maya", 18, "medium", 1, ["data"]),
      idea("Offer guest order tracking", null, null, "low", 5, ["frontend", "backend"]),
      idea("Explore gift cards at checkout", null, null, "low", 8, ["research"]),
    ],
  },
  {
    key: "MOB",
    name: "Mobile app 3.0",
    description:
      "Rebuild the iOS and Android apps around offline use and a faster start. Ships to both stores on the same day.",
    status: "active",
    health: "at-risk",
    color: "chart-2",
    lead: "liam",
    members: ["liam", "maya", "elena", "aiko", "samuel", "daniel", "jonas"],
    created: -100,
    start: -92,
    due: 38,
    tasks: [
      done("Choose the offline sync approach", "liam", -80, "urgent", 5, ["mobile", "research"]),
      done("Benchmark start time on older phones", "daniel", -74, "high", 3, ["qa", "performance"]),
      done("Run a diary study with field workers", "aiko", -66, "high", 8, ["research"]),
      done("Redesign the tab bar", "elena", -60, "medium", 3, ["design", "mobile"]),
      done("Upgrade to the new navigation library", "liam", -53, "high", 5, ["mobile"]),
      done("Build the local database layer", "liam", -44, "urgent", 8, ["mobile"], {
        subtasks: ["x Schema", "x Migrations", "x Encryption at rest"],
      }),
      done("Add a sync endpoint with conflict handling", "samuel", -36, "urgent", 8, ["backend"]),
      done("Replace the image cache", "liam", -28, "medium", 3, ["mobile", "performance"]),
      done("Fix the crash when permissions are revoked", "liam", -19, "urgent", 2, [
        "mobile",
        "bug",
      ]),
      done("Audit touch targets and contrast", "elena", -12, "medium", 3, [
        "design",
        "accessibility",
      ]),
      done("Set up crash reporting dashboards", "daniel", -6, "medium", 2, ["qa", "infra"]),
      review("Show sync status without getting in the way", "elena", 0, "high", 3, [
        "design",
        "mobile",
      ]),
      review("Compress uploads on slow networks", "samuel", 2, "medium", 5, [
        "backend",
        "performance",
      ]),
      doing("Queue edits made offline", "liam", -3, "urgent", 8, ["mobile"], {
        description:
          "Edits made without a connection wait in a queue, then replay in order. Blocked twice by the conflict rules, now unblocked.",
        subtasks: ["x Queue storage", "x Replay in order", "Conflict prompts", "Battery check"],
      }),
      doing("Cut cold start to under two seconds", "jonas", 6, "high", 8, [
        "mobile",
        "performance",
      ]),
      doing("Test the beta with 20 customers", "aiko", 7, "high", 5, ["research"]),
      todo("Support dark mode on every screen", "elena", 10, "medium", 5, ["design", "mobile"]),
      todo("Add widgets for the home screen", "liam", 20, "low", 8, ["mobile"]),
      todo("Write the store listings", "maya", 22, "medium", 2, ["content", "marketing"]),
      todo("Run the full regression suite", "daniel", 27, "high", 8, ["qa"]),
      todo("Deprecate the version 2 endpoints", "samuel", 33, "medium", 3, ["backend"]),
      idea("Scan documents with the camera", null, null, "medium", 13, ["mobile"]),
      idea("Support tablets in landscape", null, null, "low", 8, ["mobile", "design"]),
      idea("Sign in with a passkey", null, null, "high", 8, ["mobile", "security"]),
    ],
  },
  {
    key: "BIL",
    name: "Billing migration",
    description:
      "Move 4,200 subscriptions to the new billing provider with no missed invoices and no downtime.",
    status: "active",
    health: "off-track",
    color: "chart-3",
    lead: "priya",
    members: ["priya", "amara", "samuel", "mateus", "noah", "daniel", "leila"],
    created: -62,
    start: -55,
    due: 12,
    tasks: [
      done("Compare billing providers", "amara", -50, "high", 3, ["research"]),
      done("Model subscriptions in the new schema", "priya", -43, "urgent", 8, ["backend", "data"]),
      done("Build the import pipeline", "samuel", -34, "urgent", 8, ["backend"]),
      done("Reconcile a test import", "noah", -27, "high", 5, ["data"]),
      done("Set up a sandbox for support", "leila", -20, "medium", 2, ["docs"]),
      done("Fix rounding on prorated upgrades", "priya", -13, "urgent", 3, ["backend", "bug"]),
      done("Migrate internal accounts first", "samuel", -7, "high", 3, ["backend"]),
      review("Handle tax for EU customers", "priya", -2, "urgent", 8, ["backend"], {
        description:
          "The new provider rounds VAT per line, and ours rounds per invoice. Invoices have to match to the cent.",
      }),
      review("Write the rollback plan", "mateus", 1, "urgent", 2, ["infra", "docs"]),
      doing("Migrate billing webhooks", "samuel", -4, "urgent", 8, ["backend"], {
        subtasks: ["x Invoice paid", "x Payment failed", "Subscription changed", "Card expiring"],
      }),
      doing("Reconcile invoices for 500 accounts", "noah", 2, "high", 5, ["data"]),
      doing("Test failed payment recovery", "daniel", 3, "high", 5, ["qa"]),
      todo("Tell customers about the new invoices", "leila", 5, "high", 2, ["content"]),
      todo("Migrate annual plans", "samuel", 7, "urgent", 5, ["backend"]),
      todo("Migrate enterprise accounts", "priya", 9, "urgent", 8, ["backend"]),
      todo("Monitor the first billing run", "mateus", 11, "high", 3, ["infra"]),
      idea("Retire the old billing service", "mateus", null, "medium", 5, ["infra"]),
      idea("Let customers download past invoices", null, null, "low", 3, ["frontend"]),
    ],
  },
  {
    key: "ONB",
    name: "Onboarding revamp",
    description:
      "Get new teams to their first finished task within ten minutes. Today the median is 43.",
    status: "active",
    health: "on-track",
    color: "chart-5",
    lead: "maya",
    members: ["maya", "elena", "tomas", "aiko", "jonas", "leila", "noah"],
    created: -50,
    start: -45,
    due: 31,
    tasks: [
      done("Watch ten new teams set up", "aiko", -38, "high", 5, ["research"]),
      done("Define the activation metric", "noah", -33, "urgent", 2, ["data"]),
      done("Sketch three onboarding concepts", "elena", -28, "high", 5, ["design"]),
      done("Pick the checklist concept", "maya", -24, "urgent", 1, ["design"]),
      done("Write sample projects for five industries", "tomas", -17, "medium", 5, ["content"]),
      done("Track every onboarding step", "noah", -11, "high", 3, ["data"]),
      done("Remove the 12-field signup form", "jonas", -5, "urgent", 3, ["frontend"], {
        description: "Ask for an email and a team name. Everything else can wait.",
      }),
      review("Build the getting started checklist", "jonas", 0, "high", 5, ["frontend"], {
        subtasks: ["x Progress ring", "x Dismiss and restore", "x Keyboard support"],
      }),
      review("Rewrite the welcome email series", "tomas", 2, "medium", 3, ["content", "marketing"]),
      doing("Import tasks from a spreadsheet", "jonas", 6, "high", 8, ["frontend"]),
      doing("Review onboarding copy with support", "leila", 3, "medium", 2, ["content"]),
      doing("Decide what ships in the first release", "maya", 1, "urgent", 1, ["research"], {
        description: "Checklist and import are in. Template gallery is the open question.",
      }),
      todo("Plan the template gallery", "elena", 9, "medium", 3, ["design"]),
      todo("Invite teammates from the first screen", "jonas", 12, "high", 5, ["frontend"]),
      todo("Record a two-minute tour", "leila", 15, "low", 3, ["marketing"]),
      todo("Test with five new teams", "aiko", 17, "high", 5, ["research"]),
      todo("Compare activation before and after", "noah", 28, "high", 3, ["data"]),
      idea("Show tips based on the team’s role", null, null, "low", 5, ["research"]),
      idea("Add onboarding for admins", null, null, "medium", 5, ["design"]),
      idea("Import from other project tools", null, null, "medium", 13, ["backend"]),
    ],
  },
  {
    key: "ANL",
    name: "Analytics workspace",
    description:
      "Give customers reports they can build themselves, so the data team stops exporting spreadsheets by hand.",
    status: "planning",
    health: "on-track",
    color: "chart-6",
    lead: "noah",
    members: ["noah", "maya", "elena", "priya", "jonas"],
    created: -18,
    start: 8,
    due: 96,
    tasks: [
      todo("List the 20 most requested reports", "noah", 3, "high", 2, ["data", "research"]),
      todo("Write the project brief", "maya", 4, "high", 2, ["docs"]),
      todo("Estimate query costs at scale", "priya", 6, "high", 3, ["backend", "data"]),
      todo("Review how competitors handle reports", "elena", 10, "medium", 3, ["research"]),
      todo("Define the metrics dictionary", "noah", 14, "high", 5, ["data", "docs"]),
      todo("Prototype the report builder", "elena", 21, "medium", 8, ["design"]),
      idea("Choose a charting approach", "jonas", null, "medium", 3, ["frontend"]),
      idea("Design row-level permissions", "priya", null, "high", 8, ["backend", "security"]),
      idea("Schedule reports by email", null, null, "low", 5, ["backend"]),
      idea("Export to CSV", null, null, "low", 2, ["backend"]),
      idea("Share a report with a link", null, null, "medium", 3, ["frontend"]),
      idea("Save custom date ranges", null, null, "low", 2, ["frontend"]),
    ],
  },
  {
    key: "WEB",
    name: "Marketing site refresh",
    description:
      "A faster site with the new brand, clearer pricing, and customer stories. Launched on time.",
    status: "completed",
    health: "on-track",
    color: "chart-4",
    lead: "sofia",
    members: ["sofia", "tomas", "elena", "jonas", "maya"],
    created: -130,
    start: -124,
    due: -14,
    tasks: [
      done("Audit the old site", "sofia", -116, "medium", 3, ["marketing", "content"]),
      done("Interview sales about common questions", "sofia", -110, "medium", 2, ["research"]),
      done("Agree on the new site map", "sofia", -103, "high", 2, ["content"]),
      done("Design the homepage", "elena", -94, "high", 8, ["design"]),
      done("Write the homepage", "tomas", -88, "high", 3, ["content"]),
      done("Rewrite the pricing page", "tomas", -79, "urgent", 3, ["content"]),
      done("Photograph three customers", "sofia", -71, "medium", 5, ["marketing"]),
      done("Build the component library for the site", "jonas", -63, "high", 8, ["frontend"]),
      done("Design the customer story template", "elena", -57, "medium", 3, ["design"]),
      done("Publish four customer stories", "tomas", -48, "medium", 5, ["content", "marketing"]),
      done("Bring page weight under 300 KB", "jonas", -41, "high", 5, ["performance"]),
      done("Fix keyboard traps in the menu", "jonas", -35, "urgent", 2, ["accessibility", "bug"]),
      done("Redirect 180 old URLs", "jonas", -29, "high", 3, ["infra"]),
      done("Sign off on the launch", "maya", -22, "urgent", 1, ["marketing"]),
      done("Announce the new site", "sofia", -19, "high", 2, ["marketing"]),
      done("Report on the first two weeks", "sofia", -14, "low", 2, ["data", "marketing"]),
    ],
  },
  {
    key: "SOC",
    name: "SOC 2 readiness",
    description:
      "Close the gaps from the readiness review and collect three months of evidence before the audit.",
    status: "active",
    health: "at-risk",
    color: "chart-2",
    lead: "mateus",
    members: ["mateus", "priya", "leila", "daniel", "maya"],
    created: -58,
    start: -52,
    due: 64,
    tasks: [
      done("Complete the readiness review", "mateus", -45, "urgent", 5, ["security"]),
      done("Require two-factor sign-in for staff", "mateus", -37, "urgent", 2, ["security"]),
      done("Encrypt backups", "priya", -25, "urgent", 3, ["infra", "security"]),
      done("Write the incident response plan", "leila", -16, "high", 3, ["docs", "security"]),
      done("List every vendor with customer data", "leila", -8, "high", 3, ["docs"]),
      review("Automate access reviews", "mateus", 1, "high", 5, ["infra", "security"]),
      doing("Centralize audit logs", "priya", -2, "urgent", 8, ["infra", "backend"], {
        description:
          "One searchable store with a year of history. The evidence window depends on it.",
        subtasks: ["x Application logs", "Database logs", "Admin actions"],
      }),
      doing("Rehearse a database restore", "mateus", 8, "high", 3, ["infra"]),
      doing("Train the team on data handling", "leila", 11, "medium", 2, ["docs"]),
      todo("Scan dependencies on every build", "daniel", 13, "medium", 3, ["security", "qa"]),
      todo("Book a penetration test", "mateus", 16, "high", 1, ["security"]),
      todo("Approve the security policies", "maya", 19, "high", 1, ["docs", "security"]),
      todo("Collect evidence for January", "leila", 52, "medium", 5, ["docs"]),
      idea("Publish a public trust page", null, null, "low", 3, ["content", "security"]),
      idea("Start a bug bounty", null, null, "low", 5, ["security"]),
    ],
  },
  {
    key: "AST",
    name: "Support assistant beta",
    description:
      "An assistant that drafts replies for support. Paused until the help center articles are up to date.",
    status: "on-hold",
    health: "at-risk",
    color: "chart-4",
    lead: "amara",
    members: ["amara", "leila", "samuel", "noah", "tomas"],
    created: -82,
    start: -76,
    due: 80,
    tasks: [
      done("Pick three support topics to start", "leila", -68, "high", 2, ["research"]),
      done("Label 600 past conversations", "noah", -59, "high", 8, ["data"]),
      done("Build a draft reply prototype", "samuel", -47, "high", 8, ["backend"]),
      done("Measure draft quality with agents", "noah", -39, "urgent", 5, ["data", "research"], {
        description: "Agents accepted 61% of drafts. Most rejections cited an outdated article.",
      }),
      done("Decide whether to continue", "amara", -32, "urgent", 1, ["research"]),
      doing("Update the 40 most used articles", "tomas", 14, "high", 8, ["content", "docs"], {
        description: "The one thing that has to happen before the beta can restart.",
        subtasks: [
          "x Billing articles",
          "x Account articles",
          "Mobile articles",
          "Import articles",
        ],
      }),
      todo("Set rules for handing off to a person", "leila", 25, "high", 3, ["research"]),
      todo("Write guidelines for the assistant’s tone", "tomas", 30, "medium", 2, ["content"]),
      todo("Recruit ten agents for the beta", "leila", 36, "medium", 2, ["research"]),
      idea("Draft replies in Spanish", null, null, "medium", 8, ["backend", "content"]),
      idea("Suggest articles while customers type", null, null, "medium", 8, ["frontend"]),
      idea("Report on time saved per agent", "noah", null, "low", 3, ["data"]),
      idea("Summarize long conversations", null, null, "low", 5, ["backend"]),
    ],
  },
];
