import type { AccessRole, Availability, Department } from "@/lib/schemas";

export type MemberSeed = {
  name: string;
  title: string;
  department: Department;
  location: string;
  timeZone: string;
  availability: Availability;
  bio: string;
  /** Days before today. */
  joined: number;
  accessRole?: AccessRole;
};

export const memberSeeds = {
  maya: {
    name: "Maya Lindqvist",
    title: "Head of Product",
    department: "product",
    location: "Stockholm, Sweden",
    timeZone: "Europe/Stockholm",
    availability: "online",
    bio: "Keeps the roadmap short. Asks what we can leave out.",
    joined: 1460,
    accessRole: "owner",
  },
  amara: {
    name: "Amara Diallo",
    title: "Product Manager",
    department: "product",
    location: "Dakar, Senegal",
    timeZone: "Africa/Dakar",
    availability: "online",
    bio: "Runs checkout and payments. Writes briefs people finish reading.",
    joined: 820,
    accessRole: "admin",
  },
  elena: {
    name: "Elena Petrova",
    title: "Design Lead",
    department: "design",
    location: "Sofia, Bulgaria",
    timeZone: "Europe/Sofia",
    availability: "online",
    bio: "Design systems and interaction. Prototypes before meetings.",
    joined: 1105,
    accessRole: "admin",
  },
  tomas: {
    name: "Tomás Herrera",
    title: "Content Designer",
    department: "design",
    location: "Mexico City, Mexico",
    timeZone: "America/Mexico_City",
    availability: "away",
    bio: "Owns the words in the product and the style guide behind them.",
    joined: 640,
  },
  aiko: {
    name: "Aiko Tanaka",
    title: "UX Researcher",
    department: "design",
    location: "Kyoto, Japan",
    timeZone: "Asia/Tokyo",
    availability: "offline",
    bio: "Talks to customers every week and brings back the recordings.",
    joined: 510,
  },
  priya: {
    name: "Priya Raman",
    title: "Staff Engineer",
    department: "engineering",
    location: "Bengaluru, India",
    timeZone: "Asia/Kolkata",
    availability: "online",
    bio: "Payments, data models, and the migrations nobody notices.",
    joined: 1290,
    accessRole: "admin",
  },
  jonas: {
    name: "Jonas Weber",
    title: "Frontend Engineer",
    department: "engineering",
    location: "Berlin, Germany",
    timeZone: "Europe/Berlin",
    availability: "online",
    bio: "Accessibility and performance on the web client.",
    joined: 730,
  },
  samuel: {
    name: "Samuel Okafor",
    title: "Backend Engineer",
    department: "engineering",
    location: "Lagos, Nigeria",
    timeZone: "Africa/Lagos",
    availability: "away",
    bio: "APIs, queues, and webhooks.",
    joined: 455,
  },
  liam: {
    name: "Liam O’Connell",
    title: "Mobile Engineer",
    department: "engineering",
    location: "Cork, Ireland",
    timeZone: "Europe/Dublin",
    availability: "online",
    bio: "Leads the iOS and Android apps.",
    joined: 905,
  },
  mateus: {
    name: "Mateus Carvalho",
    title: "Platform Engineer",
    department: "engineering",
    location: "Porto, Portugal",
    timeZone: "Europe/Lisbon",
    availability: "online",
    bio: "Infrastructure, deploys, and security.",
    joined: 390,
  },
  daniel: {
    name: "Daniel Kim",
    title: "QA Engineer",
    department: "engineering",
    location: "Toronto, Canada",
    timeZone: "America/Toronto",
    availability: "offline",
    bio: "Breaks things on purpose so customers don’t by accident.",
    joined: 275,
  },
  noah: {
    name: "Noah Bergström",
    title: "Data Analyst",
    department: "data",
    location: "Gothenburg, Sweden",
    timeZone: "Europe/Stockholm",
    availability: "online",
    bio: "Turns event logs into decisions.",
    joined: 340,
  },
  sofia: {
    name: "Sofia Marchetti",
    title: "Marketing Manager",
    department: "marketing",
    location: "Milan, Italy",
    timeZone: "Europe/Rome",
    availability: "away",
    bio: "Launches, campaigns, and the marketing site.",
    joined: 585,
  },
  leila: {
    name: "Leila Haddad",
    title: "Customer Success Lead",
    department: "customer-success",
    location: "Amman, Jordan",
    timeZone: "Asia/Amman",
    availability: "online",
    bio: "The first to hear when something is confusing.",
    joined: 690,
  },
} as const satisfies Record<string, MemberSeed>;

export type MemberKey = keyof typeof memberSeeds;
