import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Search, MapPin, Film, Youtube, FileEdit, X } from "lucide-react";
import { useTours, type Tour } from "@/hooks/useTours";
import { useYouTube, type YouTubeVideo } from "@/hooks/useYouTube";
import { useT } from "@/i18n/LanguageProvider";

type ResultKind = "completed" | "planned" | "pending" | "video";

type SearchResult = {
  id: string;
  kind: ResultKind;
  title: string;
  subtitle?: string;
  thumbnail?: string;
  to?: { to: string; params?: Record<string, string> };
  href?: string;
};

function tourMatches(t: Tour, q: string): boolean {
  const hay = [
    t.title,
    t.city,
    t.country,
    t.status,
    t.notes,
    ...(t.atmosphereTags ?? []),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return hay.includes(q);
}

function tourToResult(t: Tour): SearchResult {
  const kind: ResultKind =
    t.status === "Completed"
      ? "completed"
      : t.status === "Pending Details"
        ? "pending"
        : "planned";
  return {
    id: `tour-${t.id}`,
    kind,
    title: t.title,
    subtitle: `${t.city}, ${t.country} · ${t.status}`,
    thumbnail: t.thumbnail,
    to:
      kind === "pending"
        ? { to: "/edit/$id", params: { id: t.id } }
        : kind === "planned"
          ? { to: "/upcoming" }
          : { to: "/completed" },
  };
}

function videoToResult(v: YouTubeVideo): SearchResult {
  return {
    id: `yt-${v.id}`,
    kind: "video",
    title: v.title,
    subtitle: "YouTube",
    thumbnail: v.thumbnail ?? undefined,
    href: v.url,
  };
}

const kindMeta: Record<ResultKind, { label: string; icon: typeof Film }> = {
  completed: { label: "Completed", icon: Film },
  planned: { label: "Planned", icon: MapPin },
  pending: { label: "Needs details", icon: FileEdit },
  video: { label: "Video", icon: Youtube },
};

export function GlobalSearch({ className = "" }: { className?: string }) {
  const { t } = useT();
  const navigate = useNavigate();
  const { data: tours } = useTours();
  const { data: yt } = useYouTube();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  // ⌘K / Ctrl+K focus
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // outside click
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    }
    window.addEventListener("mousedown", onClick);
    return () => window.removeEventListener("mousedown", onClick);
  }, []);

  const results = useMemo<SearchResult[]>(() => {
    const query = q.trim().toLowerCase();
    if (!query) return [];
    const all = tours?.all ?? [];
    const tourResults = all.filter((t) => tourMatches(t, query)).map(tourToResult);
    const videoResults = (yt?.videos ?? [])
      .filter((v) => v.title.toLowerCase().includes(query))
      .map(videoToResult);
    return [...tourResults, ...videoResults].slice(0, 20);
  }, [q, tours, yt]);

  function go(r: SearchResult) {
    setOpen(false);
    setQ("");
    if (r.href) {
      window.open(r.href, "_blank", "noopener,noreferrer");
      return;
    }
    if (r.to) {
      navigate({ to: r.to.to, params: r.to.params as never });
    }
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (results[0]) go(results[0]);
  }

  return (
    <div ref={wrapRef} className={`relative ${className}`}>
      <form
        onSubmit={onSubmit}
        className="flex items-center gap-2 rounded-full glass px-3 py-1.5 text-xs text-muted-foreground w-full md:w-64 focus-within:border-primary/40 transition-colors"
      >
        <Search className="h-3.5 w-3.5 shrink-0" />
        <input
          ref={inputRef}
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          className="bg-transparent outline-none flex-1 min-w-0 text-cream placeholder:text-muted-foreground"
          placeholder={t("top.search")}
          aria-label={t("top.search")}
        />
        {q ? (
          <button
            type="button"
            onClick={() => {
              setQ("");
              inputRef.current?.focus();
            }}
            className="text-muted-foreground hover:text-cream"
            aria-label="Clear"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        ) : (
          <kbd className="hidden md:inline text-[10px] px-1.5 py-0.5 rounded border border-border/60 text-muted-foreground">
            ⌘K
          </kbd>
        )}
      </form>

      {open && q.trim() && (
        <div className="absolute right-0 mt-2 w-[min(92vw,420px)] max-h-[70vh] overflow-y-auto rounded-2xl glass-strong border border-border/60 shadow-2xl z-50 animate-fade-up">
          {results.length === 0 ? (
            <div className="p-6 text-center">
              <div className="text-sm text-cream/80">No results found.</div>
              <div className="text-[11px] text-muted-foreground mt-1">
                Try a city, country, title or tag.
              </div>
            </div>
          ) : (
            <ul className="py-2">
              {results.map((r) => {
                const Meta = kindMeta[r.kind];
                const Icon = Meta.icon;
                const content = (
                  <div className="flex items-center gap-3 px-3 py-2 hover:bg-primary/10 transition-colors cursor-pointer">
                    <div className="relative h-10 w-14 rounded-md overflow-hidden border border-border/40 shrink-0 bg-ink/40">
                      {r.thumbnail ? (
                        <img
                          src={r.thumbnail}
                          alt=""
                          className="h-full w-full object-cover"
                          loading="lazy"
                        />
                      ) : (
                        <div className="h-full w-full grid place-items-center text-muted-foreground">
                          <Icon className="h-4 w-4" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm text-cream truncate">{r.title}</div>
                      <div className="text-[11px] text-muted-foreground truncate">
                        {r.subtitle}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 text-[10px] uppercase tracking-[0.2em] text-primary/80 shrink-0">
                      <Icon className="h-3 w-3" />
                      {Meta.label}
                    </div>
                  </div>
                );
                return (
                  <li key={r.id}>
                    {r.href ? (
                      <a
                        href={r.href}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => {
                          setOpen(false);
                          setQ("");
                        }}
                      >
                        {content}
                      </a>
                    ) : r.to ? (
                      <Link
                        to={r.to.to}
                        params={r.to.params as never}
                        onClick={() => {
                          setOpen(false);
                          setQ("");
                        }}
                      >
                        {content}
                      </Link>
                    ) : (
                      content
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
