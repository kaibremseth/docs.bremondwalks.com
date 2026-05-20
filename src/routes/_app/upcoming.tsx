import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/PageHeader";
import { TourCard } from "@/components/TourCard";
import { useTours } from "@/hooks/useTours";

export const Route = createFileRoute("/_app/upcoming")({
  head: () => ({
    meta: [
      { title: "Upcoming Tours — BremondWalks" },
      { name: "description", content: "Planned 4K walking tours across Europe." },
    ],
  }),
  component: UpcomingPage,
});

function UpcomingPage() {
  const { data, isLoading } = useTours();
  const tours = data?.upcoming ?? [];
  return (
    <div>
      <PageHeader
        eyebrow="Itinerary"
        title="Upcoming tours"
        subtitle="Routes scouted, dates locked. Awaiting the right night."
      />
      {isLoading ? (
        <p className="text-sm text-muted-foreground">Laster turer…</p>
      ) : tours.length === 0 ? (
        <p className="text-sm text-muted-foreground">Ingen planlagte turer ennå.</p>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 animate-fade-up">
          {tours.map((t) => (
            <TourCard key={t.id} tour={t} />
          ))}
        </div>
      )}
    </div>
  );
}
