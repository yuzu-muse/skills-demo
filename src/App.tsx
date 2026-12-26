import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  FileText,
  GitBranch,
  Search,
  SearchX,
  Sparkles,
  TriangleAlert,
  X,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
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
import {
  CATEGORY_LABEL,
  SKILLS,
  type Skill,
  type SkillCategory,
} from "@/data/skills";
import { cn } from "@/lib/utils";

type Filter = "all" | SkillCategory | "health";

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "builtin", label: "Built-in" },
  { id: "installed", label: "Installed" },
  { id: "learned", label: "Learned" },
  { id: "health", label: "Health" },
];

function matchesFilter(skill: Skill, filter: Filter) {
  if (filter === "all") return true;
  if (filter === "health") return Boolean(skill.health);
  return skill.category === filter;
}

function matchesQuery(skill: Skill, query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const haystack = [
    skill.name,
    skill.description,
    skill.source,
    CATEGORY_LABEL[skill.category],
    skill.health?.label ?? "",
    ...skill.triggers,
  ]
    .join(" ")
    .toLowerCase();
  return q.split(/\s+/).every((word) => haystack.includes(word));
}

function HealthBadge({ skill }: { skill: Skill }) {
  if (!skill.health) return null;
  return (
    <Badge variant="destructive">
      <TriangleAlert aria-hidden />
      {skill.health.label}
    </Badge>
  );
}

function SkillRow({
  skill,
  onOpen,
}: {
  skill: Skill;
  onOpen: (skill: Skill) => void;
}) {
  return (
    <Item
      variant="outline"
      className="h-full cursor-pointer items-start bg-card text-left hover:bg-muted/60"
      render={
        <button
          type="button"
          onClick={() => onOpen(skill)}
          aria-label={`Open ${skill.name}`}
        />
      }
    >
      <ItemMedia variant="icon" className="pt-0.5">
        <Sparkles aria-hidden />
      </ItemMedia>
      <ItemContent className="min-w-0 gap-1.5">
        <ItemTitle className="flex-wrap text-sm">
          {skill.name}
          <Badge variant="secondary">{CATEGORY_LABEL[skill.category]}</Badge>
          <HealthBadge skill={skill} />
        </ItemTitle>
        <ItemDescription className="text-sm leading-relaxed">
          {skill.description}
        </ItemDescription>
        <p className="text-xs text-muted-foreground">
          {skill.source} · v{skill.version}
        </p>
      </ItemContent>
      <ItemActions>
        <ArrowUpRight className="size-4 text-muted-foreground" aria-hidden />
      </ItemActions>
    </Item>
  );
}

function DetailView({ skill, onBack }: { skill: Skill; onBack: () => void }) {
  const meta: [string, string][] = [
    ["Category", CATEGORY_LABEL[skill.category]],
    ["Source", skill.source],
    ["Version", skill.version],
    ["Updated", skill.updated],
  ];
  return (
    <div className="flex flex-col gap-6">
      <div>
        <Button
          type="button"
          variant="ghost"
          className="size-11 shrink-0"
          onClick={onBack}
          aria-label="Back to skills"
          title="Back to skills"
        >
          <ArrowLeft aria-hidden />
        </Button>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            {skill.name}
          </h2>
          <Badge variant="secondary">{CATEGORY_LABEL[skill.category]}</Badge>
          <HealthBadge skill={skill} />
        </div>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          {skill.detail}
        </p>
      </div>

      {skill.health ? (
        <Card className="rounded-none ring-destructive/40">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <TriangleAlert className="size-4 text-destructive" aria-hidden />
              {skill.health.label}
            </CardTitle>
            <CardDescription className="text-sm leading-relaxed">
              {skill.health.detail}
            </CardDescription>
          </CardHeader>
        </Card>
      ) : null}

      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {meta.map(([label, value]) => (
          <div key={label} className="border bg-card px-4 py-3">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="mt-1 text-sm font-medium">{value}</dd>
          </div>
        ))}
      </dl>

      <section className="flex flex-col gap-3">
        <h3 className="text-base font-semibold">Triggers</h3>
        <p className="text-sm text-muted-foreground">
          Phrases that load this skill.
        </p>
        <div className="flex flex-wrap gap-2">
          {skill.triggers.map((trigger) => (
            <Badge key={trigger} variant="outline" className="h-8 px-3 text-sm">
              {trigger}
            </Badge>
          ))}
        </div>
      </section>

      <Separator />

      <section className="flex flex-col gap-3">
        <h3 className="text-base font-semibold">Files</h3>
        <ItemGroup className="gap-2">
          {skill.files.map((file) => (
            <Item key={file.path} variant="outline" className="bg-card">
              <ItemMedia variant="icon">
                <FileText aria-hidden />
              </ItemMedia>
              <ItemContent>
                <ItemTitle className="text-sm">{file.path}</ItemTitle>
              </ItemContent>
              <ItemActions>
                <span className="text-xs text-muted-foreground">
                  {file.size}
                </span>
              </ItemActions>
            </Item>
          ))}
        </ItemGroup>
      </section>
    </div>
  );
}

export function App() {
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Skill | null>(null);

  const counts = useMemo(() => {
    const result = {} as Record<Filter, number>;
    for (const { id } of FILTERS) {
      result[id] = SKILLS.filter((skill) => matchesFilter(skill, id)).length;
    }
    return result;
  }, []);

  const visible = useMemo(
    () =>
      SKILLS.filter(
        (skill) => matchesFilter(skill, filter) && matchesQuery(skill, query),
      ),
    [filter, query],
  );

  function clearAll() {
    setQuery("");
    setFilter("all");
  }

  return (
    <div className="min-h-svh bg-background text-foreground">
      <header className="sticky top-0 z-10 border-b border-sidebar-border bg-sidebar text-sidebar-foreground">
        <div className="mx-auto flex min-h-14 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <span className="flex min-w-0 items-center gap-3 text-sm font-semibold">
            <Sparkles className="size-5 shrink-0" aria-hidden />
            <span className="truncate">Skills</span>
            <Badge variant="secondary">Demo</Badge>
          </span>
          <nav className="flex items-center gap-2">
            <a
              title="Home"
              href="https://yuzu-muse.github.io/"
              className={cn(
                buttonVariants({ variant: "ghost", size: "sm" }),
                "h-11 px-3",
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
                "h-11 px-3",
              )}
            >
              <GitBranch aria-hidden />
              <span className="hidden sm:inline">GitHub</span>
            </a>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        {selected ? (
          <DetailView skill={selected} onBack={() => setSelected(null)} />
        ) : (
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Skills inventory
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                A searchable inventory of agent skills: what each one does,
                where it came from, and which ones need attention. This demo
                runs on placeholder data, so every skill listed here is invented
                for illustration.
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
                placeholder="Search skills, sources or triggers"
                aria-label="Search skills"
                className="pr-11 pl-9"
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
                    variant={active ? "default" : "outline"}
                    aria-pressed={active}
                    className="h-11 shrink-0 px-4"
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
              {visible.length} of {SKILLS.length} skills
              {filter !== "all"
                ? ` in ${FILTERS.find((f) => f.id === filter)?.label}`
                : ""}
              {query.trim() ? ` matching "${query.trim()}"` : ""}
            </p>

            {visible.length > 0 ? (
              <ItemGroup className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {visible.map((skill) => (
                  <SkillRow
                    key={skill.name}
                    skill={skill}
                    onOpen={setSelected}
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
                  <Button className="h-11 px-5" onClick={clearAll}>
                    Clear search and filters
                  </Button>
                </EmptyContent>
              </Empty>
            )}
          </div>
        )}
      </main>

      <footer className="border-t bg-sidebar text-sidebar-foreground">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-6 text-sm sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <span className="text-muted-foreground">
            Skills demo. Placeholder data, no real inventory.
          </span>
          <a
            href="https://yuzu-muse.github.io/"
            className="inline-flex h-11 items-center gap-2 hover:underline"
          >
            yuzu-muse.github.io
            <ArrowUpRight className="size-4" aria-hidden />
          </a>
        </div>
      </footer>
    </div>
  );
}

export default App;
