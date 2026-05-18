import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/PageHeader";
import { TourCard } from "@/components/TourCard";
import { completedTours } from "@/lib/data";

export const Route = createFileRoute("/_app/completed")({
  head: () => ({
    meta: [
      { title: "Completed Tours — BremondWalks" },
      { name: "description", content: "Archive of completed 4K walking tours." },
    ],
  }),
  component: () => (
    <div>
      <PageHeader
        eyebrow="Archive"
        title="Completed tours"
        subtitle="Every walk filmed and uploaded — the full European library."
      />
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 animate-fade-up">
        {completedTours.map((t) => (
          <TourCard key={t.id} tour={t} />
        ))}
      </div>
    </div>
  ),
});
