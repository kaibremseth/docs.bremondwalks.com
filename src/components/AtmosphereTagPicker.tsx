import { useMemo, useState } from "react";
import { Check, Plus, X } from "lucide-react";
import { useAtmosphereTags } from "@/hooks/useAtmosphereTags";

type Props = {
  value: string[];
  onChange: (next: string[]) => void;
};

export function AtmosphereTagPicker({ value, onChange }: Props) {
  const { data: library } = useAtmosphereTags();
  const [draft, setDraft] = useState("");

  const all = useMemo(() => {
    const set = new Set<string>();
    (library ?? []).forEach((t) => set.add(t.label));
    value.forEach((v) => set.add(v));
    return Array.from(set).sort();
  }, [library, value]);

  const toggle = (label: string) => {
    if (value.includes(label)) onChange(value.filter((v) => v !== label));
    else onChange([...value, label]);
  };

  const addCustom = () => {
    const clean = draft.trim();
    if (!clean) return;
    if (!value.includes(clean)) onChange([...value, clean]);
    setDraft("");
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5">
        {all.length === 0 && (
          <p className="text-[11px] text-muted-foreground">
            No tags in the library yet. Add a custom one below or create some in
            Settings → Atmosphere tags.
          </p>
        )}
        {all.map((label) => {
          const active = value.includes(label);
          return (
            <button
              key={label}
              type="button"
              onClick={() => toggle(label)}
              className={`text-[10px] uppercase tracking-[0.2em] rounded-full px-3 py-1.5 border transition-all inline-flex items-center gap-1 ${
                active
                  ? "border-primary bg-primary text-primary-foreground shadow-[0_0_18px_oklch(0.72_0.18_50/0.5)]"
                  : "border-cream/15 bg-cream/5 text-cream/70 hover:border-primary/40 hover:text-cream"
              }`}
            >
              {active && <Check className="h-3 w-3" />}
              {label}
            </button>
          );
        })}
      </div>

      <div className="flex gap-2">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addCustom();
            }
          }}
          placeholder="Add a custom tag…"
          className="flex-1 bg-navy/40 border border-border/60 rounded-lg px-3 py-2 text-xs text-cream outline-none focus:border-primary/60"
        />
        <button
          type="button"
          onClick={addCustom}
          className="inline-flex items-center gap-1 rounded-lg bg-primary/90 text-primary-foreground px-3 py-2 text-[10px] uppercase tracking-[0.2em] hover:bg-primary transition-colors"
        >
          <Plus className="h-3 w-3" /> Add
        </button>
      </div>

      {value.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-1 border-t border-border/40">
          {value.map((v) => (
            <span
              key={v}
              className="text-[10px] uppercase tracking-[0.2em] rounded-full px-2.5 py-1 border border-primary/40 bg-primary/10 text-cream inline-flex items-center gap-1"
            >
              {v}
              <button
                type="button"
                onClick={() => onChange(value.filter((x) => x !== v))}
                className="opacity-60 hover:opacity-100"
                aria-label={`Remove ${v}`}
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
