import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/PageHeader";
import { TourCard } from "@/components/TourCard";
import { useTours } from "@/hooks/useTours";

export const Route = createFileRoute("/_app/completed")({
  head: () => ({
    meta: [
      { title: "Completed Tours — BremondWalks" },
      { name: "description", content: "Archive of completed 4K walking tours." },
    ],
  }),
  component: CompletedPage,
});

function CompletedPage() {
  const { data, isLoading } = useTours();
  const tours = data?.completed ?? [];
  return (
    <div>
      <PageHeader
        eyebrow="Archive"
        title="Completed tours"
        subtitle="Every walk filmed and uploaded — the full European library."
      />
      {isLoading ? (
        <p className="text-sm text-muted-foreground">Laster turer…</p>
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
