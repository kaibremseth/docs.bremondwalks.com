import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Lock, Plus, Trash2, Pencil, Check, X } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/PageHeader";
import { useAuth } from "@/hooks/useAuth";
import {
  useAtmosphereTags,
  useAtmosphereTagMutations,
} from "@/hooks/useAtmosphereTags";

export const Route = createFileRoute("/_app/atmosphere")({
  head: () => ({
    meta: [{ title: "Atmosphere Tags — BremondWalks" }],
  }),
  component: AtmospherePage,
});

function AtmospherePage() {
  const { user, isAdmin, loading } = useAuth();
  const { data: tags, isLoading } = useAtmosphereTags();
  const { create, update, remove } = useAtmosphereTagMutations();
  const [draft, setDraft] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingLabel, setEditingLabel] = useState("");

  if (loading)
    return <div className="text-cream/60 text-sm">Loading…</div>;

  if (!user || !isAdmin) {
    return (
      <div className="max-w-md mx-auto glass-strong rounded-2xl p-8 text-center">
        <Lock className="h-6 w-6 text-primary mx-auto mb-4" />
        <h2 className="font-display text-2xl text-cream mb-2">Admin only</h2>
        <Link to="/auth" className="text-primary text-sm hover:underline">
          Sign in
        </Link>
      </div>
    );
  }

  const onCreate = async () => {
    const clean = draft.trim();
    if (!clean) return;
    try {
      await create.mutateAsync(clean);
      setDraft("");
      toast.success("Tag added");
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  const onSaveEdit = async (id: string) => {
    try {
      await update.mutateAsync({ id, label: editingLabel });
      setEditingId(null);
      toast.success("Tag updated");
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  const onDelete = async (id: string, label: string) => {
    if (!confirm(`Delete tag "${label}"?`)) return;
    try {
      await remove.mutateAsync(id);
      toast.success("Tag deleted");
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Library"
        title="Atmosphere tags"
        subtitle="Manage the mood tags shared by Add Tour, Edit Tour, the Featured walk and the Archive filters."
      />

      <div className="glass-strong rounded-2xl p-6 md:p-8 max-w-2xl">
        <div className="flex gap-2 mb-6">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                onCreate();
              }
            }}
            placeholder="New tag label (e.g. Rain Walks)"
            className="flex-1 bg-navy/40 border border-border/60 rounded-lg px-3 py-2.5 text-sm text-cream outline-none focus:border-primary/60"
          />
          <button
            onClick={onCreate}
            disabled={create.isPending}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary text-primary-foreground px-4 py-2.5 text-xs uppercase tracking-[0.2em] font-medium hover:shadow-[0_0_20px_oklch(0.72_0.18_50/0.5)] transition-all disabled:opacity-60"
          >
            <Plus className="h-3.5 w-3.5" /> Add
          </button>
        </div>

        {isLoading ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : !tags || tags.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No tags yet. Add the first one above.
          </p>
        ) : (
          <ul className="divide-y divide-border/40">
            {tags.map((tag) => {
              const isEditing = editingId === tag.id;
              return (
                <li
                  key={tag.id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  {isEditing ? (
                    <input
                      autoFocus
                      value={editingLabel}
                      onChange={(e) => setEditingLabel(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") onSaveEdit(tag.id);
                        if (e.key === "Escape") setEditingId(null);
                      }}
                      className="flex-1 bg-navy/40 border border-border/60 rounded-lg px-3 py-1.5 text-sm text-cream outline-none focus:border-primary/60"
                    />
                  ) : (
                    <span className="text-sm text-cream">{tag.label}</span>
                  )}

                  <div className="flex items-center gap-1">
                    {isEditing ? (
                      <>
                        <button
                          onClick={() => onSaveEdit(tag.id)}
                          className="p-2 rounded-lg text-primary hover:bg-primary/10 transition-colors"
                          aria-label="Save"
                        >
                          <Check className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => setEditingId(null)}
                          className="p-2 rounded-lg text-cream/60 hover:bg-cream/5 transition-colors"
                          aria-label="Cancel"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => {
                            setEditingId(tag.id);
                            setEditingLabel(tag.label);
                          }}
                          className="p-2 rounded-lg text-cream/70 hover:bg-cream/5 hover:text-cream transition-colors"
                          aria-label="Edit"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => onDelete(tag.id, tag.label)}
                          className="p-2 rounded-lg text-cream/70 hover:bg-destructive/10 hover:text-destructive transition-colors"
                          aria-label="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
