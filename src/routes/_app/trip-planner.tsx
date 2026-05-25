import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import {
  Lock, Plus, Trash2, MapPin, Train, Plane, Ship, Bus, Car,
  Calendar, Hotel, Camera, Upload as UploadIcon, ArrowUp, ArrowDown,
  ExternalLink, Save, Map as MapIcon, ChevronDown, ChevronRight,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/PageHeader";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_app/trip-planner")({
  head: () => ({
    meta: [
      { title: "Europe Trip Planner — BremondWalks" },
      { name: "description", content: "Plan cinematic filming trips across Europe." },
    ],
  }),
  component: TripPlannerPage,
});

type Trip = {
  id: string; title: string; start_date: string | null; end_date: string | null;
  notes: string | null; cover_image_url: string | null; status: string;
};
type Stop = {
  id: string; trip_id: string; position: number; country: string; city: string;
  route_name: string | null; status: string;
  filming_date: string | null; blue_hour: string | null; sunset_time: string | null;
  weather_notes: string | null; walk_type: string | null;
  atmosphere_goals: string[]; route_notes: string | null; gear_checklist: string[];
  hotel_name: string | null; hotel_address: string | null;
  check_in: string | null; check_out: string | null;
  booking_confirmation: string | null; walking_distance: string | null; area_notes: string | null;
  inspiration_image_urls: string[]; route_screenshot_urls: string[]; location_refs: string[];
};
type Leg = {
  id: string; trip_id: string; position: number; transport_type: string;
  departure_city: string; arrival_city: string;
  departure_time: string | null; arrival_time: string | null;
  booking_notes: string | null; ticket_url: string | null; status: string;
};
type UploadRow = {
  id: string; trip_id: string; stop_id: string | null;
  planned_upload_date: string | null; youtube_title_draft: string | null;
  thumbnail_status: string; editing_status: string; upload_status: string;
  notes: string | null;
};

const STATUSES = ["planned", "booked", "filming", "editing", "uploaded", "completed"] as const;
const TRANSPORTS = [
  { v: "train", icon: Train, label: "Train" },
  { v: "plane", icon: Plane, label: "Plane" },
  { v: "ferry", icon: Ship, label: "Ferry" },
  { v: "bus", icon: Bus, label: "Bus" },
  { v: "car", icon: Car, label: "Car" },
];
function transportIcon(t: string) {
  return TRANSPORTS.find((x) => x.v === t)?.icon ?? Train;
}
function statusColor(s: string) {
  const map: Record<string, string> = {
    planned: "bg-muted text-muted-foreground border-border",
    booked: "bg-blue-500/15 text-blue-400 border-blue-500/30",
    filming: "bg-primary/15 text-primary border-primary/30",
    editing: "bg-amber-500/15 text-amber-400 border-amber-500/30",
    uploaded: "bg-purple-500/15 text-purple-400 border-purple-500/30",
    completed: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  };
  return map[s] ?? map.planned;
}

function TripPlannerPage() {
  const { isAdmin, isAdminLoading } = useAuth();
  const [activeId, setActiveId] = useState<string | null>(null);

  const tripsQ = useQuery({
    queryKey: ["europe_trips"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("europe_trips").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data as Trip[];
    },
  });

  if (isAdminLoading) {
    return <div className="p-6 text-muted-foreground">Loading…</div>;
  }
  if (!isAdmin) {
    return (
      <div className="p-6 max-w-md mx-auto">
        <div className="glass rounded-xl p-8 text-center space-y-4">
          <div className="mx-auto h-12 w-12 rounded-full bg-primary/15 grid place-items-center">
            <Lock className="h-5 w-5 text-primary" />
          </div>
          <h2 className="font-display text-xl text-cream">Admin only</h2>
          <p className="text-sm text-muted-foreground">The Europe Trip Planner is restricted to admins.</p>
          <Link to="/" className="text-primary text-sm underline">Back to dashboard</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-7xl mx-auto">
      <PageHeader
        eyebrow="Studio"
        title="Europe Trip Planner"
        subtitle="Plan multi-city filming trips — transport, filming, hotels, uploads."
      />

      <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-6">
        <TripList
          trips={tripsQ.data ?? []}
          loading={tripsQ.isLoading}
          activeId={activeId}
          setActiveId={setActiveId}
        />
        {activeId ? (
          <TripEditor tripId={activeId} onDeleted={() => setActiveId(null)} />
        ) : (
          <div className="glass rounded-xl p-10 text-center text-muted-foreground">
            Select or create a trip to begin planning.
          </div>
        )}
      </div>
    </div>
  );
}

function TripList({
  trips, loading, activeId, setActiveId,
}: { trips: Trip[]; loading: boolean; activeId: string | null; setActiveId: (id: string) => void }) {
  const qc = useQueryClient();
  const create = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase
        .from("europe_trips").insert({ title: "New European Trip" }).select().single();
      if (error) throw error;
      return data as Trip;
    },
    onSuccess: (t) => {
      qc.invalidateQueries({ queryKey: ["europe_trips"] });
      setActiveId(t.id);
      toast.success("Trip created");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <aside className="space-y-3">
      <Button
        onClick={() => create.mutate()}
        disabled={create.isPending}
        className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
      >
        <Plus className="h-4 w-4 mr-2" /> New Trip
      </Button>
      <div className="space-y-2">
        {loading && <div className="text-sm text-muted-foreground">Loading…</div>}
        {!loading && trips.length === 0 && (
          <div className="glass rounded-xl p-4 text-sm text-muted-foreground text-center">
            No trips yet.
          </div>
        )}
        {trips.map((t) => {
          const active = activeId === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveId(t.id)}
              className={`w-full text-left rounded-xl p-4 border transition-all ${
                active
                  ? "border-primary/40 bg-primary/10"
                  : "border-border/40 bg-card/40 hover:bg-card/60"
              }`}
            >
              <div className="font-display text-cream text-base leading-tight">{t.title}</div>
              <div className="text-xs text-muted-foreground mt-1">
                {t.start_date ? new Date(t.start_date).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "—"}
                {" → "}
                {t.end_date ? new Date(t.end_date).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "—"}
              </div>
              <Badge variant="outline" className={`mt-2 text-[10px] uppercase tracking-wider ${statusColor(t.status)}`}>
                {t.status}
              </Badge>
            </button>
          );
        })}
      </div>
    </aside>
  );
}

function TripEditor({ tripId, onDeleted }: { tripId: string; onDeleted: () => void }) {
  const qc = useQueryClient();
  const tripQ = useQuery({
    queryKey: ["europe_trip", tripId],
    queryFn: async () => {
      const { data, error } = await supabase.from("europe_trips").select("*").eq("id", tripId).single();
      if (error) throw error;
      return data as Trip;
    },
  });
  const stopsQ = useQuery({
    queryKey: ["trip_stops", tripId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("trip_stops").select("*").eq("trip_id", tripId).order("position");
      if (error) throw error;
      return data as Stop[];
    },
  });
  const legsQ = useQuery({
    queryKey: ["trip_legs", tripId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("trip_legs").select("*").eq("trip_id", tripId).order("position");
      if (error) throw error;
      return data as Leg[];
    },
  });
  const uploadsQ = useQuery({
    queryKey: ["trip_uploads", tripId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("trip_uploads").select("*").eq("trip_id", tripId).order("planned_upload_date", { ascending: true, nullsFirst: false });
      if (error) throw error;
      return data as UploadRow[];
    },
  });

  const remove = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("europe_trips").delete().eq("id", tripId);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["europe_trips"] });
      toast.success("Trip deleted");
      onDeleted();
    },
  });

  if (tripQ.isLoading || !tripQ.data) return <div className="glass rounded-xl p-6 text-muted-foreground">Loading trip…</div>;
  const trip = tripQ.data;
  const stops = stopsQ.data ?? [];
  const legs = legsQ.data ?? [];
  const uploads = uploadsQ.data ?? [];

  return (
    <div className="space-y-6 min-w-0">
      <TripOverview trip={trip} stops={stops} />

      <Tabs defaultValue="stops" className="space-y-4">
        <TabsList className="bg-card/40 border border-border/40 flex-wrap h-auto">
          <TabsTrigger value="stops"><MapPin className="h-3.5 w-3.5 mr-1.5" />Stops</TabsTrigger>
          <TabsTrigger value="transport"><Train className="h-3.5 w-3.5 mr-1.5" />Transport</TabsTrigger>
          <TabsTrigger value="uploads"><UploadIcon className="h-3.5 w-3.5 mr-1.5" />Uploads</TabsTrigger>
          <TabsTrigger value="map"><MapIcon className="h-3.5 w-3.5 mr-1.5" />Route Map</TabsTrigger>
        </TabsList>

        <TabsContent value="stops" className="space-y-4">
          <StopsPanel tripId={tripId} stops={stops} />
        </TabsContent>
        <TabsContent value="transport" className="space-y-4">
          <LegsPanel tripId={tripId} legs={legs} stops={stops} />
        </TabsContent>
        <TabsContent value="uploads" className="space-y-4">
          <UploadsPanel tripId={tripId} uploads={uploads} stops={stops} />
        </TabsContent>
        <TabsContent value="map">
          <RouteMap stops={stops} legs={legs} />
        </TabsContent>
      </Tabs>

      <div className="flex justify-end pt-4 border-t border-border/40">
        <Button
          variant="ghost"
          className="text-destructive hover:text-destructive hover:bg-destructive/10"
          onClick={() => { if (confirm("Delete this trip and all its data?")) remove.mutate(); }}
        >
          <Trash2 className="h-4 w-4 mr-2" /> Delete trip
        </Button>
      </div>
    </div>
  );
}

function TripOverview({ trip, stops }: { trip: Trip; stops: Stop[] }) {
  const qc = useQueryClient();
  const [local, setLocal] = useState(trip);

  const save = useMutation({
    mutationFn: async (patch: Partial<Trip>) => {
      const { error } = await supabase.from("europe_trips").update(patch).eq("id", trip.id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["europe_trip", trip.id] });
      qc.invalidateQueries({ queryKey: ["europe_trips"] });
      toast.success("Saved");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const countries = useMemo(() => new Set(stops.map((s) => s.country).filter(Boolean)).size, [stops]);

  return (
    <div className="glass rounded-2xl p-5 md:p-6 space-y-4 relative overflow-hidden">
      <div className="absolute -top-20 -right-20 h-48 w-48 rounded-full bg-primary/20 blur-3xl" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 relative">
        <div className="md:col-span-2">
          <Label className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Trip title</Label>
          <Input
            value={local.title}
            onChange={(e) => setLocal({ ...local, title: e.target.value })}
            className="font-display text-xl md:text-2xl bg-transparent border-0 border-b border-border/40 rounded-none px-0 focus-visible:ring-0 focus-visible:border-primary"
          />
        </div>
        <div>
          <Label className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Start date</Label>
          <Input type="date" value={local.start_date ?? ""} onChange={(e) => setLocal({ ...local, start_date: e.target.value || null })} />
        </div>
        <div>
          <Label className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">End date</Label>
          <Input type="date" value={local.end_date ?? ""} onChange={(e) => setLocal({ ...local, end_date: e.target.value || null })} />
        </div>
        <div>
          <Label className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Status</Label>
          <Select value={local.status} onValueChange={(v) => setLocal({ ...local, status: v })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <StatBox label="Countries" value={countries} />
          <StatBox label="Planned walks" value={stops.length} />
        </div>
        <div className="md:col-span-2">
          <Label className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Notes</Label>
          <Textarea
            rows={3}
            placeholder="Trip overview, goals, ambience…"
            value={local.notes ?? ""}
            onChange={(e) => setLocal({ ...local, notes: e.target.value || null })}
          />
        </div>
      </div>
      <div className="flex justify-end relative">
        <Button onClick={() => save.mutate(local)} disabled={save.isPending} className="bg-primary text-primary-foreground hover:bg-primary/90">
          <Save className="h-4 w-4 mr-2" /> Save overview
        </Button>
      </div>
    </div>
  );
}

function StatBox({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-lg border border-border/40 bg-background/40 p-3 text-center">
      <div className="font-display text-2xl text-cream">{value}</div>
      <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground mt-1">{label}</div>
    </div>
  );
}

/* ---------------- Stops ---------------- */

function StopsPanel({ tripId, stops }: { tripId: string; stops: Stop[] }) {
  const qc = useQueryClient();
  const [openId, setOpenId] = useState<string | null>(null);

  const add = useMutation({
    mutationFn: async () => {
      const nextPos = stops.length > 0 ? Math.max(...stops.map((s) => s.position)) + 1 : 0;
      const { data, error } = await supabase.from("trip_stops").insert({
        trip_id: tripId, position: nextPos, country: "", city: "",
      }).select().single();
      if (error) throw error;
      return data as Stop;
    },
    onSuccess: (s) => {
      qc.invalidateQueries({ queryKey: ["trip_stops", tripId] });
      setOpenId(s.id);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const reorder = useMutation({
    mutationFn: async ({ id, dir }: { id: string; dir: -1 | 1 }) => {
      const idx = stops.findIndex((s) => s.id === id);
      const swap = stops[idx + dir];
      if (!swap) return;
      const a = stops[idx];
      await Promise.all([
        supabase.from("trip_stops").update({ position: swap.position }).eq("id", a.id),
        supabase.from("trip_stops").update({ position: a.position }).eq("id", swap.id),
      ]);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["trip_stops", tripId] }),
  });

  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center">
        <div className="text-sm text-muted-foreground">{stops.length} stop{stops.length === 1 ? "" : "s"}</div>
        <Button size="sm" onClick={() => add.mutate()} disabled={add.isPending}>
          <Plus className="h-4 w-4 mr-1.5" /> Add stop
        </Button>
      </div>
      {stops.length === 0 && (
        <div className="glass rounded-xl p-8 text-center text-muted-foreground">No stops yet. Add your first city.</div>
      )}
      <div className="space-y-3">
        {stops.map((s, i) => (
          <StopCard
            key={s.id}
            stop={s}
            isFirst={i === 0}
            isLast={i === stops.length - 1}
            open={openId === s.id}
            onToggle={() => setOpenId(openId === s.id ? null : s.id)}
            onMove={(dir) => reorder.mutate({ id: s.id, dir })}
          />
        ))}
      </div>
    </div>
  );
}

function StopCard({
  stop, isFirst, isLast, open, onToggle, onMove,
}: {
  stop: Stop; isFirst: boolean; isLast: boolean;
  open: boolean; onToggle: () => void; onMove: (dir: -1 | 1) => void;
}) {
  const qc = useQueryClient();
  const [s, setS] = useState(stop);
  const [gearInput, setGearInput] = useState("");
  const [atmoInput, setAtmoInput] = useState("");

  const save = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("trip_stops").update({
        country: s.country, city: s.city, route_name: s.route_name, status: s.status,
        filming_date: s.filming_date, blue_hour: s.blue_hour, sunset_time: s.sunset_time,
        weather_notes: s.weather_notes, walk_type: s.walk_type,
        atmosphere_goals: s.atmosphere_goals, route_notes: s.route_notes,
        gear_checklist: s.gear_checklist,
        hotel_name: s.hotel_name, hotel_address: s.hotel_address,
        check_in: s.check_in, check_out: s.check_out,
        booking_confirmation: s.booking_confirmation,
        walking_distance: s.walking_distance, area_notes: s.area_notes,
        inspiration_image_urls: s.inspiration_image_urls,
        route_screenshot_urls: s.route_screenshot_urls,
        location_refs: s.location_refs,
      }).eq("id", s.id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["trip_stops", stop.trip_id] });
      toast.success("Stop saved");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("trip_stops").delete().eq("id", stop.id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["trip_stops", stop.trip_id] }),
  });

  return (
    <div className="glass rounded-xl border border-border/40 overflow-hidden">
      <div className="flex items-center gap-2 p-3 md:p-4">
        <button onClick={onToggle} className="flex-1 flex items-center gap-3 text-left min-w-0">
          {open ? <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" /> : <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />}
          <div className="h-9 w-9 rounded-lg bg-primary/15 border border-primary/30 grid place-items-center shrink-0">
            <MapPin className="h-4 w-4 text-primary" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="font-display text-cream truncate">
              {s.city || "Untitled"}{s.country ? `, ${s.country}` : ""}
            </div>
            <div className="text-xs text-muted-foreground truncate">
              {s.route_name || (s.filming_date ? new Date(s.filming_date).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "No date")}
            </div>
          </div>
          <Badge variant="outline" className={`text-[10px] uppercase tracking-wider hidden sm:inline-flex ${statusColor(s.status)}`}>{s.status}</Badge>
        </button>
        <div className="flex flex-col gap-1">
          <Button size="icon" variant="ghost" className="h-6 w-6" disabled={isFirst} onClick={() => onMove(-1)}>
            <ArrowUp className="h-3.5 w-3.5" />
          </Button>
          <Button size="icon" variant="ghost" className="h-6 w-6" disabled={isLast} onClick={() => onMove(1)}>
            <ArrowDown className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {open && (
        <div className="px-4 pb-5 pt-2 space-y-5 border-t border-border/40">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Field label="City"><Input value={s.city} onChange={(e) => setS({ ...s, city: e.target.value })} /></Field>
            <Field label="Country"><Input value={s.country} onChange={(e) => setS({ ...s, country: e.target.value })} /></Field>
            <Field label="Route name"><Input value={s.route_name ?? ""} onChange={(e) => setS({ ...s, route_name: e.target.value || null })} placeholder="e.g. Montmartre Sunset Loop" /></Field>
            <Field label="Status">
              <Select value={s.status} onValueChange={(v) => setS({ ...s, status: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{STATUSES.map((x) => <SelectItem key={x} value={x}>{x}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
          </div>

          <SectionTitle icon={Camera} label="Filming schedule" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <Field label="Filming date"><Input type="date" value={s.filming_date ?? ""} onChange={(e) => setS({ ...s, filming_date: e.target.value || null })} /></Field>
            <Field label="Blue hour"><Input type="time" value={s.blue_hour ?? ""} onChange={(e) => setS({ ...s, blue_hour: e.target.value || null })} /></Field>
            <Field label="Sunset time"><Input type="time" value={s.sunset_time ?? ""} onChange={(e) => setS({ ...s, sunset_time: e.target.value || null })} /></Field>
            <Field label="Walk type"><Input value={s.walk_type ?? ""} onChange={(e) => setS({ ...s, walk_type: e.target.value || null })} placeholder="Sunset / Rain / Snow…" /></Field>
            <Field label="Weather notes" className="md:col-span-2"><Input value={s.weather_notes ?? ""} onChange={(e) => setS({ ...s, weather_notes: e.target.value || null })} /></Field>
            <Field label="Route notes" className="md:col-span-3"><Textarea rows={2} value={s.route_notes ?? ""} onChange={(e) => setS({ ...s, route_notes: e.target.value || null })} /></Field>
          </div>

          <TagEditor
            label="Atmosphere goals"
            tags={s.atmosphere_goals}
            input={atmoInput}
            setInput={setAtmoInput}
            onChange={(v) => setS({ ...s, atmosphere_goals: v })}
            placeholder="e.g. moody, rainy reflections"
          />
          <TagEditor
            label="Gear checklist"
            tags={s.gear_checklist}
            input={gearInput}
            setInput={setGearInput}
            onChange={(v) => setS({ ...s, gear_checklist: v })}
            placeholder="e.g. ND filter, extra battery"
          />

          <SectionTitle icon={Hotel} label="Hotel / Stay" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Field label="Hotel name"><Input value={s.hotel_name ?? ""} onChange={(e) => setS({ ...s, hotel_name: e.target.value || null })} /></Field>
            <Field label="Address"><Input value={s.hotel_address ?? ""} onChange={(e) => setS({ ...s, hotel_address: e.target.value || null })} /></Field>
            <Field label="Check-in"><Input type="date" value={s.check_in ?? ""} onChange={(e) => setS({ ...s, check_in: e.target.value || null })} /></Field>
            <Field label="Check-out"><Input type="date" value={s.check_out ?? ""} onChange={(e) => setS({ ...s, check_out: e.target.value || null })} /></Field>
            <Field label="Booking confirmation"><Input value={s.booking_confirmation ?? ""} onChange={(e) => setS({ ...s, booking_confirmation: e.target.value || null })} /></Field>
            <Field label="Walking distance to filming area"><Input value={s.walking_distance ?? ""} onChange={(e) => setS({ ...s, walking_distance: e.target.value || null })} placeholder="e.g. 8 min walk" /></Field>
            <Field label="Quiet / noisy area notes" className="md:col-span-2"><Textarea rows={2} value={s.area_notes ?? ""} onChange={(e) => setS({ ...s, area_notes: e.target.value || null })} /></Field>
          </div>

          <SectionTitle icon={Camera} label="Media references" />
          <UrlListEditor label="Inspiration image URLs" urls={s.inspiration_image_urls} onChange={(v) => setS({ ...s, inspiration_image_urls: v })} placeholder="https://…" />
          <UrlListEditor label="Route screenshot URLs" urls={s.route_screenshot_urls} onChange={(v) => setS({ ...s, route_screenshot_urls: v })} placeholder="https://…" />
          <UrlListEditor label="Location references (Google Maps, etc.)" urls={s.location_refs} onChange={(v) => setS({ ...s, location_refs: v })} placeholder="https://maps.google.com/…" />

          <div className="flex justify-between gap-2 pt-3 border-t border-border/40">
            <Button
              variant="ghost"
              className="text-destructive hover:text-destructive hover:bg-destructive/10"
              onClick={() => { if (confirm("Delete this stop?")) remove.mutate(); }}
            >
              <Trash2 className="h-4 w-4 mr-2" /> Delete stop
            </Button>
            <Button onClick={() => save.mutate()} disabled={save.isPending} className="bg-primary text-primary-foreground hover:bg-primary/90">
              <Save className="h-4 w-4 mr-2" /> Save stop
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <Label className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{label}</Label>
      <div className="mt-1">{children}</div>
    </div>
  );
}

function SectionTitle({ icon: Icon, label }: { icon: React.ComponentType<{ className?: string }>; label: string }) {
  return (
    <div className="flex items-center gap-2 pt-2">
      <Icon className="h-3.5 w-3.5 text-primary" />
      <div className="text-[11px] uppercase tracking-[0.25em] text-primary font-medium">{label}</div>
      <div className="h-px flex-1 bg-gradient-to-r from-primary/30 to-transparent" />
    </div>
  );
}

function TagEditor({
  label, tags, input, setInput, onChange, placeholder,
}: {
  label: string; tags: string[]; input: string; setInput: (v: string) => void;
  onChange: (v: string[]) => void; placeholder?: string;
}) {
  const add = () => {
    const v = input.trim();
    if (!v) return;
    onChange([...tags, v]);
    setInput("");
  };
  return (
    <div>
      <Label className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{label}</Label>
      <div className="mt-1 flex flex-wrap gap-1.5 mb-2">
        {tags.map((t, i) => (
          <Badge key={i} variant="outline" className="bg-primary/10 text-primary border-primary/30 gap-1">
            {t}
            <button onClick={() => onChange(tags.filter((_, j) => j !== i))} className="hover:text-destructive">×</button>
          </Badge>
        ))}
        {tags.length === 0 && <span className="text-xs text-muted-foreground">None</span>}
      </div>
      <div className="flex gap-2">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }}
          placeholder={placeholder}
        />
        <Button type="button" size="sm" variant="outline" onClick={add}><Plus className="h-4 w-4" /></Button>
      </div>
    </div>
  );
}

function UrlListEditor({
  label, urls, onChange, placeholder,
}: { label: string; urls: string[]; onChange: (v: string[]) => void; placeholder?: string }) {
  const [v, setV] = useState("");
  return (
    <div>
      <Label className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{label}</Label>
      <div className="space-y-1.5 mt-1 mb-2">
        {urls.map((u, i) => (
          <div key={i} className="flex items-center gap-2 text-sm">
            <a href={u} target="_blank" rel="noreferrer" className="text-primary truncate flex-1 hover:underline">{u}</a>
            <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
            <button onClick={() => onChange(urls.filter((_, j) => j !== i))} className="text-muted-foreground hover:text-destructive">
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
        {urls.length === 0 && <div className="text-xs text-muted-foreground">None</div>}
      </div>
      <div className="flex gap-2">
        <Input value={v} onChange={(e) => setV(e.target.value)} placeholder={placeholder} />
        <Button type="button" size="sm" variant="outline" onClick={() => { if (v.trim()) { onChange([...urls, v.trim()]); setV(""); } }}>
          <Plus className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

/* ---------------- Legs ---------------- */

function LegsPanel({ tripId, legs, stops }: { tripId: string; legs: Leg[]; stops: Stop[] }) {
  const qc = useQueryClient();
  const cityOptions = useMemo(() => {
    const set = new Set<string>();
    stops.forEach((s) => { if (s.city) set.add(s.city); });
    return Array.from(set);
  }, [stops]);

  const add = useMutation({
    mutationFn: async () => {
      const nextPos = legs.length > 0 ? Math.max(...legs.map((l) => l.position)) + 1 : 0;
      const { error } = await supabase.from("trip_legs").insert({
        trip_id: tripId, position: nextPos, transport_type: "train",
        departure_city: cityOptions[0] ?? "", arrival_city: cityOptions[1] ?? "",
      });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["trip_legs", tripId] }),
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center">
        <div className="text-sm text-muted-foreground">{legs.length} leg{legs.length === 1 ? "" : "s"}</div>
        <Button size="sm" onClick={() => add.mutate()} disabled={add.isPending}>
          <Plus className="h-4 w-4 mr-1.5" /> Add leg
        </Button>
      </div>
      {legs.length === 0 && (
        <div className="glass rounded-xl p-8 text-center text-muted-foreground">No transport yet. Add a train, plane, ferry, bus or car leg.</div>
      )}
      <div className="space-y-3">
        {legs.map((l) => <LegCard key={l.id} leg={l} cityOptions={cityOptions} />)}
      </div>
    </div>
  );
}

function LegCard({ leg, cityOptions }: { leg: Leg; cityOptions: string[] }) {
  const qc = useQueryClient();
  const [l, setL] = useState(leg);
  const Icon = transportIcon(l.transport_type);

  const save = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("trip_legs").update({
        transport_type: l.transport_type, departure_city: l.departure_city, arrival_city: l.arrival_city,
        departure_time: l.departure_time, arrival_time: l.arrival_time,
        booking_notes: l.booking_notes, ticket_url: l.ticket_url, status: l.status,
      }).eq("id", l.id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["trip_legs", leg.trip_id] }); toast.success("Leg saved"); },
    onError: (e: Error) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: async () => { const { error } = await supabase.from("trip_legs").delete().eq("id", leg.id); if (error) throw error; },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["trip_legs", leg.trip_id] }),
  });

  return (
    <div className="glass rounded-xl p-4 md:p-5 border border-border/40 space-y-4">
      <div className="flex items-center gap-3">
        <div className="h-9 w-9 rounded-lg bg-primary/15 border border-primary/30 grid place-items-center shrink-0">
          <Icon className="h-4 w-4 text-primary" />
        </div>
        <div className="flex-1 min-w-0 font-display text-cream truncate">
          {l.departure_city || "?"} → {l.arrival_city || "?"}
        </div>
        <Badge variant="outline" className={`text-[10px] uppercase tracking-wider ${statusColor(l.status)}`}>{l.status}</Badge>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <Field label="Transport">
          <Select value={l.transport_type} onValueChange={(v) => setL({ ...l, transport_type: v })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{TRANSPORTS.map((t) => <SelectItem key={t.v} value={t.v}>{t.label}</SelectItem>)}</SelectContent>
          </Select>
        </Field>
        <Field label="Status">
          <Select value={l.status} onValueChange={(v) => setL({ ...l, status: v })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
          </Select>
        </Field>
        <Field label="Departure city">
          <Input list={`cities-${l.id}`} value={l.departure_city} onChange={(e) => setL({ ...l, departure_city: e.target.value })} />
          <datalist id={`cities-${l.id}`}>{cityOptions.map((c) => <option key={c} value={c} />)}</datalist>
        </Field>
        <Field label="Arrival city"><Input value={l.arrival_city} onChange={(e) => setL({ ...l, arrival_city: e.target.value })} /></Field>
        <Field label="Departure time"><Input type="datetime-local" value={l.departure_time ? l.departure_time.slice(0, 16) : ""} onChange={(e) => setL({ ...l, departure_time: e.target.value ? new Date(e.target.value).toISOString() : null })} /></Field>
        <Field label="Arrival time"><Input type="datetime-local" value={l.arrival_time ? l.arrival_time.slice(0, 16) : ""} onChange={(e) => setL({ ...l, arrival_time: e.target.value ? new Date(e.target.value).toISOString() : null })} /></Field>
        <Field label="Ticket URL" className="md:col-span-2"><Input value={l.ticket_url ?? ""} onChange={(e) => setL({ ...l, ticket_url: e.target.value || null })} placeholder="https://…" /></Field>
        <Field label="Booking notes" className="md:col-span-2"><Textarea rows={2} value={l.booking_notes ?? ""} onChange={(e) => setL({ ...l, booking_notes: e.target.value || null })} /></Field>
      </div>
      <div className="flex justify-between gap-2 pt-3 border-t border-border/40">
        <Button variant="ghost" className="text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => { if (confirm("Delete this leg?")) remove.mutate(); }}>
          <Trash2 className="h-4 w-4 mr-2" /> Delete
        </Button>
        <Button onClick={() => save.mutate()} disabled={save.isPending} className="bg-primary text-primary-foreground hover:bg-primary/90">
          <Save className="h-4 w-4 mr-2" /> Save leg
        </Button>
      </div>
    </div>
  );
}

/* ---------------- Uploads ---------------- */

function UploadsPanel({ tripId, uploads, stops }: { tripId: string; uploads: UploadRow[]; stops: Stop[] }) {
  const qc = useQueryClient();
  const add = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("trip_uploads").insert({
        trip_id: tripId, stop_id: stops[0]?.id ?? null,
      });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["trip_uploads", tripId] }),
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center">
        <div className="text-sm text-muted-foreground">{uploads.length} planned upload{uploads.length === 1 ? "" : "s"}</div>
        <Button size="sm" onClick={() => add.mutate()} disabled={add.isPending}>
          <Plus className="h-4 w-4 mr-1.5" /> Add upload
        </Button>
      </div>
      {uploads.length === 0 && (
        <div className="glass rounded-xl p-8 text-center text-muted-foreground">No uploads scheduled yet.</div>
      )}
      <div className="space-y-3">
        {uploads.map((u) => <UploadCard key={u.id} row={u} stops={stops} />)}
      </div>
    </div>
  );
}

function UploadCard({ row, stops }: { row: UploadRow; stops: Stop[] }) {
  const qc = useQueryClient();
  const [u, setU] = useState(row);
  const save = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("trip_uploads").update({
        stop_id: u.stop_id, planned_upload_date: u.planned_upload_date,
        youtube_title_draft: u.youtube_title_draft,
        thumbnail_status: u.thumbnail_status, editing_status: u.editing_status,
        upload_status: u.upload_status, notes: u.notes,
      }).eq("id", u.id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["trip_uploads", row.trip_id] }); toast.success("Upload saved"); },
    onError: (e: Error) => toast.error(e.message),
  });
  const remove = useMutation({
    mutationFn: async () => { const { error } = await supabase.from("trip_uploads").delete().eq("id", row.id); if (error) throw error; },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["trip_uploads", row.trip_id] }),
  });

  const linkedStop = stops.find((s) => s.id === u.stop_id);

  return (
    <div className="glass rounded-xl p-4 md:p-5 border border-border/40 space-y-4">
      <div className="flex items-center gap-3">
        <div className="h-9 w-9 rounded-lg bg-primary/15 border border-primary/30 grid place-items-center shrink-0">
          <UploadIcon className="h-4 w-4 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-display text-cream truncate">{u.youtube_title_draft || "Untitled upload"}</div>
          <div className="text-xs text-muted-foreground truncate">
            {linkedStop ? `${linkedStop.city}, ${linkedStop.country}` : "No linked stop"}
            {u.planned_upload_date ? ` · ${new Date(u.planned_upload_date).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}` : ""}
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <Field label="Linked stop">
          <Select value={u.stop_id ?? "none"} onValueChange={(v) => setU({ ...u, stop_id: v === "none" ? null : v })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="none">None</SelectItem>
              {stops.map((s) => <SelectItem key={s.id} value={s.id}>{s.city || "Untitled"} {s.country ? `, ${s.country}` : ""}</SelectItem>)}
            </SelectContent>
          </Select>
        </Field>
        <Field label="Planned upload date"><Input type="date" value={u.planned_upload_date ?? ""} onChange={(e) => setU({ ...u, planned_upload_date: e.target.value || null })} /></Field>
        <Field label="YouTube title draft" className="md:col-span-2"><Input value={u.youtube_title_draft ?? ""} onChange={(e) => setU({ ...u, youtube_title_draft: e.target.value || null })} /></Field>
        <Field label="Editing status">
          <Select value={u.editing_status} onValueChange={(v) => setU({ ...u, editing_status: v })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
          </Select>
        </Field>
        <Field label="Thumbnail status">
          <Select value={u.thumbnail_status} onValueChange={(v) => setU({ ...u, thumbnail_status: v })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
          </Select>
        </Field>
        <Field label="Upload status">
          <Select value={u.upload_status} onValueChange={(v) => setU({ ...u, upload_status: v })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
          </Select>
        </Field>
        <Field label="Notes" className="md:col-span-2"><Textarea rows={2} value={u.notes ?? ""} onChange={(e) => setU({ ...u, notes: e.target.value || null })} /></Field>
      </div>
      <div className="flex justify-between gap-2 pt-3 border-t border-border/40">
        <Button variant="ghost" className="text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => { if (confirm("Delete this upload?")) remove.mutate(); }}>
          <Trash2 className="h-4 w-4 mr-2" /> Delete
        </Button>
        <Button onClick={() => save.mutate()} disabled={save.isPending} className="bg-primary text-primary-foreground hover:bg-primary/90">
          <Save className="h-4 w-4 mr-2" /> Save
        </Button>
      </div>
    </div>
  );
}

/* ---------------- Route Map (stylized SVG) ---------------- */

// Approximate lat/long for common European cities. Anything missing is shown
// in a fallback list under the map.
const CITY_COORDS: Record<string, [number, number]> = {
  // [lon, lat]
  paris: [2.35, 48.86], london: [-0.13, 51.51], berlin: [13.4, 52.52],
  rome: [12.5, 41.9], madrid: [-3.7, 40.42], lisbon: [-9.14, 38.72],
  amsterdam: [4.9, 52.37], brussels: [4.35, 50.85], vienna: [16.37, 48.21],
  prague: [14.43, 50.08], budapest: [19.04, 47.5], warsaw: [21.01, 52.23],
  copenhagen: [12.57, 55.68], stockholm: [18.07, 59.33], oslo: [10.75, 59.91],
  helsinki: [24.94, 60.17], dublin: [-6.27, 53.35], edinburgh: [-3.19, 55.95],
  zurich: [8.54, 47.38], geneva: [6.14, 46.2], munich: [11.58, 48.14],
  hamburg: [10.0, 53.55], milan: [9.19, 45.46], venice: [12.34, 45.44],
  florence: [11.26, 43.77], naples: [14.27, 40.85], barcelona: [2.17, 41.38],
  seville: [-5.99, 37.39], porto: [-8.61, 41.15], athens: [23.73, 37.98],
  istanbul: [28.98, 41.01], bergen: [5.32, 60.39], reykjavik: [-21.94, 64.15],
  bremen: [8.81, 53.08], hannover: [9.73, 52.37],
};
function coordFor(city: string): [number, number] | null {
  return CITY_COORDS[city.trim().toLowerCase()] ?? null;
}

function RouteMap({ stops, legs }: { stops: Stop[]; legs: Leg[] }) {
  const W = 800, H = 520;
  // Europe bounding box (approx)
  const lonMin = -12, lonMax = 32, latMin = 35, latMax = 66;
  const project = ([lon, lat]: [number, number]) => {
    const x = ((lon - lonMin) / (lonMax - lonMin)) * W;
    const y = H - ((lat - latMin) / (latMax - latMin)) * H;
    return [x, y] as const;
  };

  const pts = stops
    .map((s) => ({ s, c: coordFor(s.city) }))
    .filter((x) => x.c) as { s: Stop; c: [number, number] }[];

  const unknown = stops.filter((s) => s.city && !coordFor(s.city));

  return (
    <div className="glass rounded-xl p-4 md:p-6 space-y-4">
      <div className="text-sm text-muted-foreground">
        Stylized route map ({pts.length} of {stops.length} stops located).
      </div>
      <div className="relative w-full overflow-hidden rounded-lg border border-border/40 bg-[#06101f]">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto">
          <defs>
            <radialGradient id="glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#e87832" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#e87832" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width={W} height={H} fill="#06101f" />
          {/* Decorative grid */}
          {Array.from({ length: 9 }).map((_, i) => (
            <line key={`v${i}`} x1={(i + 1) * (W / 10)} y1={0} x2={(i + 1) * (W / 10)} y2={H} stroke="#0d1a30" strokeWidth={1} />
          ))}
          {Array.from({ length: 6 }).map((_, i) => (
            <line key={`h${i}`} x1={0} y1={(i + 1) * (H / 7)} x2={W} y2={(i + 1) * (H / 7)} stroke="#0d1a30" strokeWidth={1} />
          ))}
          {/* Legs as connecting lines (between stops in order) */}
          {pts.map((p, i) => {
            if (i === 0) return null;
            const a = project(pts[i - 1].c); const b = project(p.c);
            return (
              <g key={`leg-${i}`}>
                <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#e87832" strokeOpacity="0.4" strokeWidth={1.5} strokeDasharray="4 4" />
              </g>
            );
          })}
          {/* Markers */}
          {pts.map(({ s, c }, i) => {
            const [x, y] = project(c);
            return (
              <g key={s.id}>
                <circle cx={x} cy={y} r={18} fill="url(#glow)" />
                <circle cx={x} cy={y} r={5} fill="#e87832" stroke="#f5ead5" strokeWidth={1.5} />
                <text x={x + 9} y={y - 9} fill="#f5ead5" fontSize={11} fontFamily="serif">
                  {i + 1}. {s.city}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      {unknown.length > 0 && (
        <div className="text-xs text-muted-foreground">
          Not plotted (unknown coordinates): {unknown.map((s) => s.city).join(", ")}
        </div>
      )}
      {legs.length > 0 && (
        <div className="space-y-1.5">
          <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Transport legs</div>
          {legs.map((l) => {
            const Icon = transportIcon(l.transport_type);
            return (
              <div key={l.id} className="flex items-center gap-2 text-sm text-cream/90">
                <Icon className="h-3.5 w-3.5 text-primary" />
                {l.departure_city} → {l.arrival_city}
                <span className="text-muted-foreground text-xs">· {l.transport_type}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
