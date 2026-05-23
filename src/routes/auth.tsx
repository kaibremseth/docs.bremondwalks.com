import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Footprints, ArrowLeft, Lock } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [{ title: "Logg inn — BremondWalks" }],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const { session } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (session) navigate({ to: "/" });
  }, [session, navigate]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      toast.success("Velkommen tilbake.");
      navigate({ to: "/" });
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen grid place-items-center bg-background px-4 py-10 grain">
      <div className="w-full max-w-md">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-muted-foreground hover:text-primary mb-8"
        >
          <ArrowLeft className="h-3 w-3" /> Tilbake til siden
        </Link>

        <div className="glass-strong rounded-2xl p-8 relative overflow-hidden">
          <div className="absolute -top-20 -right-20 h-40 w-40 rounded-full bg-primary/20 blur-3xl" />
          <div className="flex items-center gap-3 mb-6 relative">
            <div className="h-10 w-10 rounded-lg bg-primary/15 border border-primary/30 grid place-items-center">
              <Footprints className="h-4 w-4 text-primary" />
            </div>
            <div>
              <div className="font-display text-lg text-cream leading-tight">
                BREMOND<span className="text-primary">WALKS</span>
              </div>
              <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
                Creator studio
              </div>
            </div>
          </div>

          <h1 className="font-display text-3xl text-cream mb-1">Logg inn</h1>
          <p className="text-sm text-muted-foreground mb-6">
            Logg inn for å administrere turene dine.
          </p>

          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-2">
              <Label className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
                E-post
              </Label>
              <Input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-navy/40 border-border/60 h-11 text-cream"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
                Passord
              </Label>
              <Input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-navy/40 border-border/60 h-11 text-cream"
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-full bg-primary text-primary-foreground py-2.5 text-sm font-medium hover:shadow-[0_0_30px_oklch(0.72_0.18_50/0.5)] transition-all disabled:opacity-60"
            >
              {busy ? "Vent…" : "Logg inn"}
            </button>
          </form>

          <div className="mt-6 flex items-start gap-2 rounded-lg border border-border/50 bg-navy/30 p-3 text-[11px] text-muted-foreground">
            <Lock className="h-3.5 w-3.5 mt-0.5 text-primary/80 shrink-0" />
            <p>
              Registrering er stengt. Kun kontoer opprettet av en administrator har tilgang.
              Kontakt eieren av siden hvis du trenger tilgang.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
