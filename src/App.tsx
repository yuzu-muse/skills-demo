// Composition copied from the skills-2 Space App (itself ported from this
// demo): sticky slim header, search + filter buttons, status line, card
// grid, Markdown detail. Demo adaptations only: data comes from the mock
// seam in data/skills.ts (no RPC/react-query), the header right cluster adds
// the Demo badge + Home/GitHub links after the Space meta/refresh cluster,
// and filter/query/open persist to localStorage (parse/serializeSession
// mirror the Space helpers; open is re-resolved against the mock index).
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  GitBranch,
  RefreshCw,
  Search,
  SearchX,
  ServerOff,
  Sparkles,
  TriangleAlert,
  X,
} from "lucide-react";
import {
  getIndex,
  getSkill,
  type SkillDetail,
  type SkillsIndex,
} from "@/data/skills";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Markdown } from "@/lib/markdown";
import { cn } from "@/lib/utils";

// Demo mock seam: same shapes as the Space getIndex/getSkill responses,
// served from data/skills.ts instead of the Space RPC client.
type Index = SkillsIndex;
type Skill = Index["skills"][number];
type DetailSkill = SkillDetail;
type Health = Index["health"];
type KindId = Skill["kind"];
type SourceId = Skill["source"];
type FlagCode = Skill["flags"][number]["code"];
type Flag = Skill["flags"][number];
type Filter = "all" | KindId | "health";

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "builtin", label: "Built-in" },
  { id: "installed", label: "Installed" },
  { id: "learned", label: "Learned" },
  { id: "health", label: "Health" },
];

const SESSION_KEY = "skills-demo:session:v1";
const SESSION_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;
type SkillsSession = {
  filter: Filter;
  query: string;
  open: { source: SourceId; slug: string } | null;
};

function parseSession(raw: string | null): SkillsSession | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as {
      v?: unknown;
      savedAt?: unknown;
      state?: Partial<SkillsSession>;
    };
    if (parsed.v !== 1 || typeof parsed.savedAt !== "number") return null;
    if (Date.now() - parsed.savedAt > SESSION_MAX_AGE_MS) return null;
    if (parsed.savedAt > Date.now()) return null;
    const s = parsed.state;
    if (!s || typeof s !== "object") return null;
    const filter = FILTERS.some((f) => f.id === s.filter)
      ? (s.filter as Filter)
      : "all";
    let open: SkillsSession["open"] = null;
    const rawOpen = s.open as { source?: unknown; slug?: unknown } | null;
    if (
      rawOpen &&
      typeof rawOpen.slug === "string" &&
      (rawOpen.source === "builtin" ||
        rawOpen.source === "custom" ||
        rawOpen.source === "global")
    ) {
      open = { source: rawOpen.source, slug: rawOpen.slug };
    }
    return {
      filter,
      query: typeof s.query === "string" ? s.query.slice(0, 200) : "",
      open,
    };
  } catch {
    return null;
  }
}

function serializeSession(state: SkillsSession): string {
  const value = JSON.stringify({ v: 1, savedAt: Date.now(), state });
  if (value.length <= 8192) return value;
  return JSON.stringify({
    v: 1,
    savedAt: Date.now(),
    state: { ...state, query: "" },
  });
}

const KIND_LABEL: Record<KindId, string> = {
  builtin: "Built-in",
  installed: "Installed",
  learned: "Learned",
};

const FLAG_LABEL: Record<FlagCode, string> = {
  "missing-skill-md": "Missing SKILL.md",
  "missing-description": "No description",
  "missing-frontmatter": "No frontmatter",
  duplicate: "Duplicate",
  "stale-copy": "Stale copy",
};

const HEALTH_GROUPS: { code: FlagCode; title: string }[] = [
  { code: "stale-copy", title: "Stale copies" },
  { code: "duplicate", title: "Duplicates" },
  { code: "missing-skill-md", title: "Missing SKILL.md" },
  { code: "missing-description", title: "Missing description" },
  { code: "missing-frontmatter", title: "Missing frontmatter" },
];

function kindLabel(kind: KindId): string {
  return KIND_LABEL[kind];
}

// Where a skill came from, in the demo's card-footer voice.
function originLabel(skill: Pick<Skill, "kind" | "source">): string {
  if (skill.kind === "builtin") return "Bundled with the agent";
  if (skill.kind === "learned") return "Written from a repeated workflow";
  return skill.source === "global" ? "Installed via bunx" : "Installed pick";
}

function formatDate(value: string | null): string {
  if (!value) return "unknown";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("en-SG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatTime(value: string): string {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleTimeString("en-SG", { hour: "numeric", minute: "2-digit" });
}

function formatBytes(size: number): string {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

function matchesFilter(skill: Skill, filter: Filter): boolean {
  if (filter === "all") return true;
  if (filter === "health") return skill.flags.length > 0;
  return skill.kind === filter;
}

function matchesQuery(skill: Skill, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const haystack = [
    skill.name,
    skill.description,
    skill.slug,
    kindLabel(skill.kind),
    originLabel(skill),
    ...skill.flags.map((f) => FLAG_LABEL[f.code]),
  ]
    .join(" ")
    .toLowerCase();
  return q.split(/\s+/).every((word) => haystack.includes(word));
}

function FlagBadge({ flag }: { flag: Flag }) {
  const variant =
    flag.severity === "error"
      ? "destructive"
      : flag.severity === "warning"
        ? "warn"
        : "secondary";
  return (
    <Badge variant={variant} title={flag.message}>
      <TriangleAlert aria-hidden />
      {FLAG_LABEL[flag.code] ?? flag.code}
    </Badge>
  );
}

function HealthPanel({
  health,
  onOpen,
}: {
  health: Health;
  onOpen: (source: SourceId, slug: string) => void;
}) {
  return (
    <Card aria-label="Health report" className="gap-0 py-0">
      <CardHeader className="flex flex-wrap items-center justify-between gap-2 px-4 pt-4 pb-3">
        <CardTitle className="flex items-center gap-2 text-base tracking-tight">
          <TriangleAlert className="size-4 text-status-warn" aria-hidden />
          Health report
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          {health.count} flag{health.count === 1 ? "" : "s"} across{" "}
          {health.skillsWithFlags} skill
          {health.skillsWithFlags === 1 ? "" : "s"}
        </p>
      </CardHeader>
      <Separator />
      <CardContent className="flex flex-col gap-4 px-4 py-4">
        {HEALTH_GROUPS.map((group) => {
          const items = health.flags.filter((f) => f.code === group.code);
          return (
            <div key={group.code}>
              <h3 className="flex items-center gap-2 text-sm font-semibold">
                {group.title}
                <Badge variant="secondary" className="font-mono">
                  {items.length}
                </Badge>
              </h3>
              {items.length === 0 ? (
                <p className="mt-1 text-xs text-muted-foreground">None.</p>
              ) : (
                <ItemGroup className="mt-2 grid gap-1 md:grid-cols-2">
                  {items.map((f) => (
                    <Item
                      key={`${f.code}-${f.source}-${f.slug}`}
                      size="sm"
                      className="min-h-11 min-w-0 items-start px-2 py-2 text-left hover:bg-accent"
                      render={
                        <button
                          type="button"
                          aria-label={`Open ${f.name}`}
                          onClick={() => onOpen(f.source, f.slug)}
                        />
                      }
                    >
                      <Badge variant="secondary">{kindLabel(f.kind)}</Badge>
                      <ItemContent className="min-w-0">
                        <ItemTitle className="w-full truncate text-sm">
                          {f.name}
                        </ItemTitle>
                        <ItemDescription className="leading-snug">
                          {f.message}
                        </ItemDescription>
                      </ItemContent>
                    </Item>
                  ))}
                </ItemGroup>
              )}
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

function SkillRow({
  skill,
  onOpen,
}: {
  skill: Skill;
  onOpen: (source: SourceId, slug: string) => void;
}) {
  const meta = [
    originLabel(skill),
    skill.updated ? `Updated ${formatDate(skill.updated)}` : null,
    skill.extraFiles > 0
      ? `${skill.extraFiles} extra file${skill.extraFiles === 1 ? "" : "s"}`
      : null,
  ]
    .filter(Boolean)
    .join(" · ");
  return (
    <Item
      variant="outline"
      className="h-full cursor-pointer items-start bg-card text-left hover:bg-muted/60"
      render={
        <button
          type="button"
          aria-label={`Open ${skill.name}`}
          onClick={() => onOpen(skill.source, skill.slug)}
        />
      }
    >
      <ItemMedia variant="icon" className="pt-0.5">
        <Sparkles aria-hidden />
      </ItemMedia>
      <ItemContent className="min-w-0 gap-1.5">
        <ItemTitle className="flex-wrap text-sm">
          <span className="min-w-0 break-words">{skill.name}</span>
          <Badge variant="secondary">{kindLabel(skill.kind)}</Badge>
          {skill.flags.map((flag) => (
            <FlagBadge key={flag.code} flag={flag} />
          ))}
        </ItemTitle>
        <ItemDescription className="line-clamp-3 text-sm leading-relaxed">
          {skill.exists
            ? skill.description || "No description in this skill file."
            : "No SKILL.md file in this directory."}
        </ItemDescription>
        <p className="text-xs text-muted-foreground">{meta}</p>
      </ItemContent>
      <ItemActions>
        <ArrowUpRight className="size-4 text-muted-foreground" aria-hidden />
      </ItemActions>
    </Item>
  );
}

function Detail({
  skill,
  loading,
  error,
  onBack,
  onRetry,
  onOpen,
}: {
  skill: DetailSkill | null;
  loading: boolean;
  error: unknown;
  onBack: () => void;
  onRetry: () => void;
  onOpen: (source: SourceId, slug: string) => void;
}) {
  if (loading) {
    return (
      <div className="flex flex-col gap-3" aria-label="Loading skill">
        <Skeleton className="h-11 w-40" />
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-5 w-full max-w-2xl" />
        <Skeleton className="h-5 w-4/5 max-w-2xl" />
        <Skeleton className="h-24" />
      </div>
    );
  }
  if (error || !skill) {
    return (
      <div className="flex flex-col gap-6">
        <div>
          <Button
            type="button"
            variant="ghost"
            className="size-11 shrink-0"
            aria-label="Back to skills"
            title="Back to skills"
            onClick={onBack}
          >
            <ArrowLeft aria-hidden />
          </Button>
        </div>
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              {error ? <ServerOff aria-hidden /> : <SearchX aria-hidden />}
            </EmptyMedia>
            <EmptyTitle>
              {error
                ? "Cannot load this skill"
                : "This skill is not in the skill folders"}
            </EmptyTitle>
            <EmptyDescription>
              {error
                ? error instanceof Error
                  ? error.message
                  : "The backend did not answer."
                : "The folder was moved or removed, or the skill name does not match."}
            </EmptyDescription>
          </EmptyHeader>
          {error ? (
            <EmptyContent>
              <Button type="button" onClick={onRetry} className="h-11 px-5">
                Try again
              </Button>
            </EmptyContent>
          ) : null}
        </Empty>
      </div>
    );
  }

  const meta: [string, string][] = [
    ["Category", kindLabel(skill.kind)],
    ["Source", originLabel(skill)],
    ...(skill.updated
      ? [["Updated", formatDate(skill.updated)] as [string, string]]
      : []),
    ["Size", formatBytes(skill.size)],
    ["Lines", String(skill.lines)],
    ["Extra files", String(skill.extraFiles)],
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Button
          type="button"
          variant="ghost"
          className="size-11 shrink-0"
          aria-label="Back to skills"
          title="Back to skills"
          onClick={onBack}
        >
          <ArrowLeft aria-hidden />
        </Button>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="min-w-0 text-2xl font-semibold tracking-tight break-words sm:text-3xl">
            {skill.name}
          </h2>
          <Badge variant="secondary">{kindLabel(skill.kind)}</Badge>
          {skill.flags.map((flag) => (
            <FlagBadge key={flag.code} flag={flag} />
          ))}
        </div>
        <p className="font-mono text-xs text-muted-foreground">{skill.slug}</p>
        {skill.description && (
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            {skill.description}
          </p>
        )}
      </div>

      {skill.flags.length > 0 && (
        <Card
          aria-label="Health flags"
          className="rounded-none ring-destructive/40"
        >
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <TriangleAlert className="size-4 text-destructive" aria-hidden />
              Health flags
            </CardTitle>
            <CardDescription className="text-sm leading-relaxed">
              <ul className="flex flex-col gap-2">
                {skill.flags.map((flag) => (
                  <li
                    key={flag.code}
                    className="flex flex-wrap items-start gap-2"
                  >
                    <FlagBadge flag={flag} />
                    <span className="min-w-0 flex-1">{flag.message}</span>
                  </li>
                ))}
              </ul>
            </CardDescription>
          </CardHeader>
        </Card>
      )}

      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {meta.map(([label, value]) => (
          <div key={label} className="border bg-card px-4 py-3">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="mt-1 text-sm font-medium">{value}</dd>
          </div>
        ))}
        <div className="col-span-2 border bg-card px-4 py-3 lg:col-span-4">
          <dt className="text-xs text-muted-foreground">Path</dt>
          <dd className="mt-1 font-mono text-xs break-all">{skill.path}</dd>
        </div>
      </dl>

      {skill.counterparts.length > 0 && (
        <>
          <Separator />
          <section
            aria-label="Duplicates and overlap"
            className="flex flex-col gap-3"
          >
            <h3 className="text-base font-semibold">Also found elsewhere</h3>
            <ItemGroup className="grid gap-2 md:grid-cols-2">
              {skill.counterparts.map((c) => (
                <Item
                  key={`${c.source}-${c.slug}`}
                  variant="outline"
                  size="sm"
                  className="min-h-11 cursor-pointer bg-card px-3 py-2 text-left hover:bg-muted/60"
                  render={
                    <button
                      type="button"
                      aria-label={`Open ${c.name} in ${kindLabel(c.kind)}`}
                      onClick={() => onOpen(c.source, c.slug)}
                    />
                  }
                >
                  <Badge variant="secondary">{kindLabel(c.kind)}</Badge>
                  <ItemContent className="min-w-0 gap-0.5">
                    <ItemTitle className="w-full truncate text-sm">
                      {c.name}
                    </ItemTitle>
                    <span className="block truncate font-mono text-[11px] text-muted-foreground">
                      {c.source}/{c.slug}
                    </span>
                  </ItemContent>
                  {c.status && (
                    <Badge
                      variant={c.status === "stale copy" ? "warn" : "secondary"}
                    >
                      {c.status}
                    </Badge>
                  )}
                  <ItemActions>
                    <ArrowUpRight
                      className="size-4 text-muted-foreground"
                      aria-hidden
                    />
                  </ItemActions>
                </Item>
              ))}
            </ItemGroup>
          </section>
        </>
      )}

      <Separator />

      <section aria-label="SKILL.md" className="flex min-w-0 flex-col gap-3">
        <h3 className="text-base font-semibold">SKILL.md</h3>
        {skill.exists ? (
          skill.markdown.trim() ? (
            <Markdown source={skill.markdown} />
          ) : (
            <p className="text-sm text-muted-foreground">
              This SKILL.md is empty.
            </p>
          )
        ) : (
          <div className="rounded-none border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
            This directory has no SKILL.md file. Path:{" "}
            <span className="font-mono break-all">{skill.path}</span>
          </div>
        )}
      </section>
    </div>
  );
}

function readInitialSession(): SkillsSession {
  const fallback: SkillsSession = { filter: "all", query: "", open: null };
  try {
    const parsed = parseSession(localStorage.getItem(SESSION_KEY));
    if (!parsed) return fallback;
    // Re-resolve the restored open skill against the mock index.
    if (
      parsed.open &&
      !getIndex("").skills.some(
        (s) => s.source === parsed.open?.source && s.slug === parsed.open?.slug,
      )
    ) {
      parsed.open = null;
    }
    return parsed;
  } catch {
    return fallback;
  }
}

export function App() {
  const [initialSession] = useState(readInitialSession);
  const [filter, setFilter] = useState<Filter>(initialSession.filter);
  const [query, setQuery] = useState(initialSession.query);
  const [open, setOpen] = useState<SkillsSession["open"]>(initialSession.open);
  const [generatedAt, setGeneratedAt] = useState(() =>
    new Date().toISOString(),
  );
  const [refreshing, setRefreshing] = useState(false);
  const refreshTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sessionTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latestSession = useRef<SkillsSession>({ filter, query, open });
  latestSession.current = { filter, query, open };

  useEffect(
    () => () => {
      if (refreshTimer.current) clearTimeout(refreshTimer.current);
    },
    [],
  );

  // Debounced (400ms) localStorage save; flushed immediately on unmount.
  useEffect(() => {
    sessionTimer.current = setTimeout(() => {
      try {
        localStorage.setItem(
          SESSION_KEY,
          serializeSession({ filter, query, open }),
        );
      } catch {
        // Storage unavailable (private mode etc.) — restore is best-effort.
      }
    }, 400);
    return () => {
      if (sessionTimer.current) clearTimeout(sessionTimer.current);
    };
  }, [filter, query, open]);

  useEffect(
    () => () => {
      if (!sessionTimer.current) return;
      clearTimeout(sessionTimer.current);
      try {
        localStorage.setItem(
          SESSION_KEY,
          serializeSession(latestSession.current),
        );
      } catch {
        // Best-effort flush only.
      }
    },
    [],
  );

  const indexData = useMemo(() => getIndex(generatedAt), [generatedAt]);
  const skills = indexData.skills;
  const total = indexData.counts.total;

  const detailSkill = useMemo(
    () => (open ? getSkill(open.source, open.slug) : null),
    [open],
  );

  const counts = useMemo(() => {
    const result = {} as Record<Filter, number>;
    for (const { id } of FILTERS) {
      result[id] =
        id === "all"
          ? total
          : id === "health"
            ? indexData.health.skillsWithFlags
            : indexData.counts.byKind[id];
    }
    return result;
  }, [indexData, total]);

  const filtered = useMemo(
    () =>
      skills.filter((s) => matchesFilter(s, filter) && matchesQuery(s, query)),
    [skills, filter, query],
  );

  const refresh = () => {
    if (refreshing) return;
    setRefreshing(true);
    refreshTimer.current = setTimeout(() => {
      setGeneratedAt(new Date().toISOString());
      setRefreshing(false);
    }, 700);
  };

  const openSkill = (source: SourceId, slug: string) => {
    setOpen({ source, slug });
    window.scrollTo({ top: 0 });
  };

  const clearAll = () => {
    setQuery("");
    setFilter("all");
  };

  const searching = query.trim().length > 0;

  return (
    <div className="dark flex min-h-dvh flex-col bg-background text-foreground">
      <header className="sticky top-0 z-10 border-b border-sidebar-border bg-sidebar text-sidebar-foreground pt-safe">
        <div className="mx-auto flex min-h-14 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <span className="flex min-w-0 items-center gap-3 text-sm font-semibold">
            <Sparkles className="size-5 shrink-0" aria-hidden />
            Skills
          </span>
          <div className="flex shrink-0 items-center gap-2">
            <span className="hidden truncate text-sm font-normal text-muted-foreground sm:inline">
              Generated {formatTime(indexData.generatedAt)}
            </span>
            <Button
              type="button"
              variant="ghost"
              aria-label="Refresh skills"
              title="Refresh skills"
              aria-busy={refreshing}
              onClick={refresh}
              className="size-11 shrink-0 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            >
              <RefreshCw
                aria-hidden
                className={cn(
                  refreshing && "animate-spin motion-reduce:animate-none",
                )}
              />
            </Button>
            <Badge variant="secondary">Demo</Badge>
            <a
              href="https://yuzu-muse.github.io/"
              className={cn(
                buttonVariants({ variant: "ghost", size: "sm" }),
                "h-11 px-3 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
              )}
            >
              Home
            </a>
            <a
              title="GitHub"
              aria-label="GitHub"
              href="https://github.com/yuzu-muse/skills-demo"
              className={cn(
                buttonVariants({ variant: "ghost", size: "sm" }),
                "h-11 px-3 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
              )}
            >
              <GitBranch aria-hidden />
              <span className="hidden sm:inline">GitHub</span>
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        {open ? (
          <Detail
            key={`${open.source}/${open.slug}`}
            skill={detailSkill}
            loading={false}
            error={null}
            onBack={() => {
              setOpen(null);
              window.scrollTo({ top: 0 });
            }}
            onRetry={refresh}
            onOpen={openSkill}
          />
        ) : (
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Skills inventory
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                A searchable inventory of agent skills: what each one does,
                where it came from, and which ones need attention.
              </p>
            </div>

            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden
              />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search skills, descriptions or slugs"
                aria-label="Search skills by name, description or slug"
                className="h-11 pr-11 pl-9 text-base md:text-sm"
              />
              {query ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute top-1/2 right-1 size-11 -translate-y-1/2"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  title="Clear search"
                >
                  <X aria-hidden />
                </Button>
              ) : null}
            </div>

            <div
              className="flex gap-2 overflow-x-auto pb-1"
              role="group"
              aria-label="Filter by category"
            >
              {FILTERS.map(({ id, label }) => {
                const active = filter === id;
                return (
                  <Button
                    key={id}
                    type="button"
                    variant={active ? "default" : "outline"}
                    aria-pressed={active}
                    aria-label={
                      id === "health"
                        ? `Health, ${counts[id]} skills with flags`
                        : `${label}, ${counts[id]} skills`
                    }
                    className="h-11 shrink-0 px-4 text-sm"
                    onClick={() => setFilter(id)}
                  >
                    {label}
                    <Badge variant={active ? "secondary" : "outline"}>
                      {counts[id]}
                    </Badge>
                  </Button>
                );
              })}
            </div>

            <p className="text-sm text-muted-foreground" role="status">
              {filtered.length} of {total} skills
              {filter !== "all"
                ? ` in ${FILTERS.find((f) => f.id === filter)?.label}`
                : ""}
              {searching ? ` matching "${query.trim()}"` : ""}
            </p>

            {filter === "health" && (
              <HealthPanel health={indexData.health} onOpen={openSkill} />
            )}

            {filtered.length > 0 ? (
              <ItemGroup className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filtered.map((skill) => (
                  <SkillRow
                    key={`${skill.source}-${skill.slug}`}
                    skill={skill}
                    onOpen={openSkill}
                  />
                ))}
              </ItemGroup>
            ) : (
              <Empty className="border">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <SearchX aria-hidden />
                  </EmptyMedia>
                  <EmptyTitle>No skills found</EmptyTitle>
                  <EmptyDescription>
                    Nothing matches the current search and filter. Try a shorter
                    search, or clear both to see the full inventory.
                  </EmptyDescription>
                </EmptyHeader>
                <EmptyContent>
                  <Button
                    type="button"
                    className="h-11 px-5"
                    onClick={clearAll}
                  >
                    Clear search and filters
                  </Button>
                </EmptyContent>
              </Empty>
            )}
          </div>
        )}
      </main>

      <footer className="border-t border-sidebar-border bg-sidebar text-sidebar-foreground pb-safe">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-6 text-sm sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <span className="text-muted-foreground">Skills inventory</span>
          <span className="text-muted-foreground">
            Built-in {indexData.counts.byKind.builtin} · Installed{" "}
            {indexData.counts.byKind.installed} · Learned{" "}
            {indexData.counts.byKind.learned}
          </span>
        </div>
      </footer>
    </div>
  );
}

export default App;
