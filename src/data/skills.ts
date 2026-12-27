// Placeholder mock data for this demo. Every skill below is invented for
// illustration; nothing here reflects a real inventory.

export type SkillCategory = "builtin" | "installed" | "learned";

export type Skill = {
  name: string;
  category: SkillCategory;
  description: string;
  detail: string;
  source: string;
  version: string;
  updated: string;
  triggers: string[];
  files: { path: string; size: string }[];
  health?: { label: string; detail: string };
};

export const CATEGORY_LABEL: Record<SkillCategory, string> = {
  builtin: "Built-in",
  installed: "Installed",
  learned: "Learned",
};

function files(...paths: [string, string][]) {
  return paths.map(([path, size]) => ({ path, size }));
}

export const SKILLS: Skill[] = [
  // Built-in
  {
    name: "web-search",
    category: "builtin",
    description: "Search the public web and summarise results with sources.",
    detail:
      "Runs text queries against a web index, ranks the results, and returns a short summary with links to the pages it used. Used whenever a question needs current information rather than model knowledge.",
    source: "Bundled with the agent",
    version: "1.4.0",
    updated: "2026-11-18",
    triggers: ["search the web", "look this up", "latest news on"],
    files: files(
      ["SKILL.md", "3.1 KB"],
      ["references/query-tips.md", "1.8 KB"],
    ),
  },
  {
    name: "calendar",
    category: "builtin",
    description: "Read, create and update calendar events and reminders.",
    detail:
      "Lists upcoming events, checks for clashes before booking, and creates or moves events with the right timezone. Timed items go to the calendar; undated tasks go to reminders.",
    source: "Bundled with the agent",
    version: "2.1.0",
    updated: "2026-12-02",
    triggers: ["add to my calendar", "what is on today", "remind me"],
    files: files(["SKILL.md", "4.0 KB"], ["references/timezones.md", "1.2 KB"]),
  },
  {
    name: "email-triage",
    category: "builtin",
    description: "Sort incoming mail into act, read later and ignore.",
    detail:
      "Scans new mail, groups threads by sender and urgency, and surfaces only the messages that need a reply or a decision. Drafts are prepared but never sent without approval.",
    source: "Bundled with the agent",
    version: "1.9.2",
    updated: "2026-11-30",
    triggers: ["check my email", "any important mail", "draft a reply"],
    files: files(["SKILL.md", "3.6 KB"]),
  },
  {
    name: "file-organizer",
    category: "builtin",
    description: "Tidy folders, rename batches and find duplicate files.",
    detail:
      "Inventories a folder, proposes a structure, and moves or renames files in small verified batches. Duplicates are reported with checksums before anything is deleted.",
    source: "Bundled with the agent",
    version: "1.2.1",
    updated: "2026-10-21",
    triggers: ["organise this folder", "find duplicates", "rename these files"],
    files: files(["SKILL.md", "2.9 KB"], ["scripts/scan.py", "5.4 KB"]),
  },
  {
    name: "meeting-notes",
    category: "builtin",
    description: "Turn transcripts into decisions and action items.",
    detail:
      "Reads a meeting transcript or recording, extracts decisions with owners and dates, and writes a recap that can be sent to attendees or filed as a note.",
    source: "Bundled with the agent",
    version: "1.6.0",
    updated: "2026-11-11",
    triggers: [
      "summarise this meeting",
      "action items from",
      "write up the call",
    ],
    files: files(["SKILL.md", "3.3 KB"], ["templates/recap.md", "0.9 KB"]),
  },
  {
    name: "translation",
    category: "builtin",
    description: "Translate text while keeping tone, names and formatting.",
    detail:
      "Translates between languages with attention to register and idiom. Names, numbers and markup are preserved, and uncertain phrases are flagged instead of guessed.",
    source: "Bundled with the agent",
    version: "1.1.0",
    updated: "2026-09-14",
    triggers: ["translate this", "how do you say", "in Spanish"],
    files: files(["SKILL.md", "2.2 KB"]),
  },
  {
    name: "weather-brief",
    category: "builtin",
    description: "Short forecasts tuned to plans, not raw numbers.",
    detail:
      "Fetches the forecast for a place and time window and answers the practical question behind it: whether to carry an umbrella, leave earlier, or move an outdoor plan.",
    source: "Bundled with the agent",
    version: "1.0.3",
    updated: "2026-10-05",
    triggers: ["will it rain", "weather tomorrow", "forecast for"],
    files: files(["SKILL.md", "1.9 KB"]),
  },
  {
    name: "task-tracking",
    category: "builtin",
    description: "Track commitments, deliveries and follow-ups over time.",
    detail:
      "Keeps a list of open commitments with owners and due dates, logs progress as it happens, and closes items only when the outcome is confirmed.",
    source: "Bundled with the agent",
    version: "2.0.0",
    updated: "2026-12-09",
    triggers: ["track this", "follow up on", "what is still open"],
    files: files(["SKILL.md", "3.8 KB"], ["references/states.md", "1.1 KB"]),
  },
  // Installed
  {
    name: "pdf-tools",
    category: "installed",
    description: "Extract text, tables and pages from PDF documents.",
    detail:
      "Reads PDFs page by page, pulls tables into structured rows, and can split, merge or render pages as images for visual checks.",
    source: "Community registry",
    version: "3.2.1",
    updated: "2026-11-25",
    triggers: ["read this PDF", "extract the table", "split this document"],
    files: files(
      ["SKILL.md", "4.4 KB"],
      ["scripts/extract.py", "7.2 KB"],
      ["scripts/render.py", "4.1 KB"],
    ),
  },
  {
    name: "code-review",
    category: "installed",
    description: "Review diffs for bugs, risks and missing tests.",
    detail:
      "Reads a diff in context, checks the changed behaviour against the surrounding code, and reports findings ranked by severity with file and line references.",
    source: "Community registry",
    version: "2.4.0",
    updated: "2026-12-06",
    triggers: ["review this diff", "check this pull request", "any bugs here"],
    files: files(["SKILL.md", "5.0 KB"], ["references/checklist.md", "2.6 KB"]),
  },
  {
    name: "spreadsheet-cleaner",
    category: "installed",
    description: "Normalise messy spreadsheets into clean tables.",
    detail:
      "Detects header rows, merges split columns, standardises dates and numbers, and writes a cleaned copy next to the original with a change log.",
    source: "Community registry",
    version: "1.7.4",
    updated: "2026-11-02",
    triggers: ["clean this sheet", "fix these columns", "dedupe rows"],
    files: files(["SKILL.md", "3.0 KB"], ["scripts/clean.py", "6.3 KB"]),
  },
  {
    name: "image-resizer",
    category: "installed",
    description: "Batch resize, crop and convert images for the web.",
    detail:
      "Produces responsive image sets at several widths, converts to modern formats, and reports the size saving per file before overwriting anything.",
    source: "Community registry",
    version: "1.3.0",
    updated: "2026-10-17",
    triggers: ["resize these images", "make web versions", "compress photos"],
    files: files(["SKILL.md", "2.4 KB"], ["scripts/resize.py", "3.9 KB"]),
  },
  {
    name: "legacy-import",
    category: "installed",
    description: "Import bookmarks and notes from older tools.",
    detail:
      "Parses export files from discontinued note and bookmark tools and maps them into the current format, preserving tags and timestamps where possible.",
    source: "Community registry",
    version: "0.9.1",
    updated: "2026-06-28",
    triggers: ["import my old notes", "migrate bookmarks"],
    files: files(["SKILL.md", "2.7 KB"], ["scripts/import.py", "8.0 KB"]),
    health: {
      label: "Stale copy",
      detail:
        "The installed copy is behind the registry version. Update it before the next import run.",
    },
  },
  {
    name: "diagram-maker",
    category: "installed",
    description: "Draw flowcharts and architecture diagrams as code.",
    detail:
      "Turns a description of a system or process into a diagram source file, renders it, and iterates on layout until labels stop overlapping.",
    source: "Community registry",
    version: "2.0.2",
    updated: "2026-11-19",
    triggers: ["draw a diagram", "flowchart this", "map the architecture"],
    files: files(["SKILL.md", "3.5 KB"], ["templates/flow.mmd", "0.6 KB"]),
  },
  {
    name: "price-watcher",
    category: "installed",
    description: "Watch product pages and report price or stock changes.",
    detail:
      "Checks a saved list of product pages on a schedule and reports only real changes: a price drop, a restock, or a listing that disappeared.",
    source: "Community registry",
    version: "1.5.0",
    updated: "2026-12-01",
    triggers: ["watch this price", "tell me when it drops", "back in stock"],
    files: files(["SKILL.md", "2.8 KB"], ["scripts/check.py", "4.6 KB"]),
  },
  {
    name: "notes-sync",
    category: "installed",
    description: "Mirror notes between two folders with conflict reports.",
    detail:
      "Compares two note folders, copies newer versions across, and lists conflicts side by side instead of silently overwriting either side.",
    source: "Community registry",
    version: "1.0.0",
    updated: "2026-08-30",
    triggers: ["sync my notes", "mirror this folder"],
    files: files(["SKILL.md", "2.1 KB"], ["scripts/sync.py", "5.1 KB"]),
    health: {
      label: "Duplicate",
      detail:
        "A second copy of this skill exists under a different folder name. Remove one so triggers resolve to a single copy.",
    },
  },
  // Learned
  {
    name: "morning-brief",
    category: "learned",
    description: "Assemble the daily brief from feeds, mail and calendar.",
    detail:
      "Written after the same morning routine repeated for weeks: pull the overnight feeds, scan mail for anything urgent, list the day ahead, and keep it to one scannable read.",
    source: "Written from a repeated workflow",
    version: "1.8.0",
    updated: "2026-12-10",
    triggers: ["morning brief", "start my day", "overnight update"],
    files: files(
      ["SKILL.md", "4.9 KB"],
      ["references/sources.md", "2.0 KB"],
      ["templates/brief.md", "1.4 KB"],
    ),
  },
  {
    name: "release-notes",
    category: "learned",
    description: "Draft release notes from commits and merged changes.",
    detail:
      "Groups commits by user-facing change, drops internal churn, and writes notes in the house voice with links back to each change.",
    source: "Written from a repeated workflow",
    version: "1.2.0",
    updated: "2026-11-27",
    triggers: ["write release notes", "changelog for this version"],
    files: files(["SKILL.md", "3.2 KB"]),
  },
  {
    name: "trip-planner",
    category: "learned",
    description: "Plan trips as one itinerary with bookings kept distinct.",
    detail:
      "Builds a day-by-day itinerary that separates ideas, options and confirmed bookings, and checks travel times between stops before suggesting an order.",
    source: "Written from a repeated workflow",
    version: "1.4.1",
    updated: "2026-11-08",
    triggers: ["plan a trip", "itinerary for", "where should we stay"],
    files: files(["SKILL.md", "4.2 KB"], ["templates/itinerary.md", "1.0 KB"]),
  },
  {
    name: "budget-review",
    category: "learned",
    description: "Monthly spending review against a simple budget.",
    detail:
      "Imports transactions, categorises them with rules learned from past corrections, and highlights the few categories that moved the most.",
    source: "Written from a repeated workflow",
    version: "1.1.2",
    updated: "2026-12-04",
    triggers: ["review my spending", "budget check", "where did it go"],
    files: files(["SKILL.md", "3.7 KB"], ["scripts/categorise.py", "5.8 KB"]),
  },
  {
    name: "reading-list",
    category: "learned",
    description: "Capture articles, summarise them and resurface weekly.",
    detail:
      "Saves links with a two-line summary and tags, then resurfaces the oldest unread items each week so the list does not quietly grow forever.",
    source: "Written from a repeated workflow",
    version: "0.8.0",
    updated: "2026-09-22",
    triggers: ["save this article", "reading list", "what should I read"],
    files: files(["SKILL.md", "2.6 KB"]),
    health: {
      label: "Missing SKILL.md",
      detail:
        "The skill folder exists but its SKILL.md is missing, so the agent cannot load its instructions.",
    },
  },
  {
    name: "home-inventory",
    category: "learned",
    description: "Keep a searchable list of household items and warranties.",
    detail:
      "Records purchases with receipts and warranty end dates, and answers where something is stored or whether it is still covered.",
    source: "Written from a repeated workflow",
    version: "1.0.1",
    updated: "2026-10-29",
    triggers: ["where is the", "warranty for", "add to inventory"],
    files: files(["SKILL.md", "2.9 KB"], ["data/items.yaml", "6.7 KB"]),
  },
  {
    name: "workout-log",
    category: "learned",
    description: "Log sessions and show progress against simple targets.",
    detail:
      "Records workouts in plain language, normalises exercises and loads, and charts progress over comparable sessions rather than single days.",
    source: "Written from a repeated workflow",
    version: "1.3.0",
    updated: "2026-11-15",
    triggers: ["log my workout", "training progress", "last session"],
    files: files(["SKILL.md", "3.1 KB"], ["scripts/stats.py", "4.3 KB"]),
  },
  {
    name: "gift-ideas",
    category: "learned",
    description: "Collect gift ideas per person through the year.",
    detail:
      "Notes gift ideas whenever they come up, grouped by person and occasion, and reminds ahead of birthdays with the shortlist already attached.",
    source: "Written from a repeated workflow",
    version: "0.7.0",
    updated: "2026-08-12",
    triggers: ["gift idea for", "birthday coming up", "what to buy"],
    files: files(["SKILL.md", "2.3 KB"], ["data/ideas.yaml", "3.4 KB"]),
    health: {
      label: "No frontmatter",
      detail:
        "SKILL.md has no frontmatter block, so its name and description cannot be indexed.",
    },
  },
];

// ---------------------------------------------------------------------------
// Mock seam: mirrors the Space's getIndex/getSkill response shapes
// (ts-spaces/skills-2/server/src/actions.ts) over the invented SKILLS above,
// so the demo App can use the Space composition verbatim. Bodies are
// generated from each mock skill's detail/triggers/files; counterparts are
// always empty in the mock (no duplicate targets exist in the demo set).
// ---------------------------------------------------------------------------

export type SourceId = "builtin" | "custom" | "global";
export type FlagCode =
  | "missing-skill-md"
  | "missing-description"
  | "missing-frontmatter"
  | "duplicate"
  | "stale-copy";

export type SkillFlag = {
  code: FlagCode;
  severity: "error" | "warning" | "info";
  message: string;
};

export type SkillCounterpart = {
  source: SourceId;
  slug: string;
  name: string;
  kind: SkillCategory;
  status: string | null;
};

export type SkillMeta = {
  source: SourceId;
  kind: SkillCategory;
  slug: string;
  name: string;
  description: string;
  path: string;
  size: number;
  lines: number;
  updated: string | null;
  hasFrontmatter: boolean;
  extraFiles: number;
  exists: boolean;
  contentHash: string | null;
  flags: SkillFlag[];
  counterparts: SkillCounterpart[];
};

export type SkillDetail = SkillMeta & { markdown: string };

export type SkillsIndex = {
  generatedAt: string;
  counts: {
    total: number;
    bySource: Record<SourceId, number>;
    byKind: Record<SkillCategory, number>;
  };
  skills: SkillMeta[];
  health: {
    count: number;
    skillsWithFlags: number;
    byCode: Record<FlagCode, number>;
    flags: (SkillFlag & {
      source: SourceId;
      slug: string;
      name: string;
      kind: SkillCategory;
    })[];
  };
};

const FLAG_BY_LABEL: Record<
  string,
  { code: FlagCode; severity: SkillFlag["severity"] }
> = {
  "Stale copy": { code: "stale-copy", severity: "warning" },
  Duplicate: { code: "duplicate", severity: "warning" },
  "Missing SKILL.md": { code: "missing-skill-md", severity: "error" },
  "No frontmatter": { code: "missing-frontmatter", severity: "warning" },
};

function sourceFor(skill: Skill): SourceId {
  if (skill.category === "builtin") return "builtin";
  if (skill.category === "learned") return "custom";
  return "global";
}

function pathFor(source: SourceId, slug: string): string {
  if (source === "builtin") return `builtin/${slug}/SKILL.md`;
  if (source === "custom") return `~/workspace/custom-skills/${slug}/SKILL.md`;
  return `~/.agents/skills/${slug}/SKILL.md`;
}

function mockBody(skill: Skill): string {
  const lines = [
    `# ${skill.name}`,
    "",
    skill.detail,
    "",
    "## When to use",
    "",
    ...skill.triggers.map((trigger) => `- \`${trigger}\``),
    "",
    "## Files",
    "",
    ...skill.files.map((file) => `- \`${file.path}\` — ${file.size}`),
    "",
    "> Placeholder demo body generated from the mock record above.",
    "",
  ];
  return lines.join("\n");
}

function toMeta(skill: Skill): SkillMeta {
  const source = sourceFor(skill);
  const flag = skill.health ? FLAG_BY_LABEL[skill.health.label] : undefined;
  const exists = skill.health?.label !== "Missing SKILL.md";
  const body = exists ? mockBody(skill) : "";
  return {
    source,
    kind: skill.category,
    slug: skill.name,
    name: skill.name,
    description: skill.description,
    path: pathFor(source, skill.name),
    size: body.length,
    lines: body ? body.split("\n").length : 0,
    updated: skill.updated,
    hasFrontmatter: skill.health?.label !== "No frontmatter",
    extraFiles: Math.max(0, skill.files.length - 1),
    exists,
    contentHash: null,
    flags: flag
      ? [
          {
            code: flag.code,
            severity: flag.severity,
            message: skill.health?.detail ?? skill.health?.label ?? "",
          },
        ]
      : [],
    counterparts: [],
  };
}

export function getIndex(generatedAt: string): SkillsIndex {
  const skills = SKILLS.map(toMeta);
  const byKind: Record<SkillCategory, number> = {
    builtin: 0,
    installed: 0,
    learned: 0,
  };
  const bySource: Record<SourceId, number> = {
    builtin: 0,
    custom: 0,
    global: 0,
  };
  const byCode: Record<FlagCode, number> = {
    "missing-skill-md": 0,
    "missing-description": 0,
    "missing-frontmatter": 0,
    duplicate: 0,
    "stale-copy": 0,
  };
  const flags: SkillsIndex["health"]["flags"] = [];
  for (const skill of skills) {
    byKind[skill.kind] += 1;
    bySource[skill.source] += 1;
    for (const flag of skill.flags) {
      byCode[flag.code] += 1;
      flags.push({
        ...flag,
        source: skill.source,
        slug: skill.slug,
        name: skill.name,
        kind: skill.kind,
      });
    }
  }
  return {
    generatedAt,
    counts: { total: skills.length, byKind, bySource },
    skills,
    health: {
      count: flags.length,
      skillsWithFlags: skills.filter((s) => s.flags.length > 0).length,
      byCode,
      flags,
    },
  };
}

export function getSkill(source: SourceId, slug: string): SkillDetail | null {
  const skill = SKILLS.find((s) => s.name === slug && sourceFor(s) === source);
  if (!skill) return null;
  const meta = toMeta(skill);
  return { ...meta, markdown: meta.exists ? mockBody(skill) : "" };
}
