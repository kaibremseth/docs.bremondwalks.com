import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/PageHeader";
import { TourCard } from "@/components/TourCard";
import { upcomingTours } from "@/lib/data";

export const Route = createFileRoute("/_app/upcoming")({
  head: () => ({
    meta: [
      { title: "Upcoming Tours — BremondWalks" },
      { name: "description", content: "Planned 4K walking tours across Europe." },
    ],
  }),
  component: () => (
    <div>
      <PageHeader
        eyebrow="Itinerary"
        title="Upcoming tours"
        subtitle="Routes scouted, dates locked. Awaiting the right night."
      />
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 animate-fade-up">
        {upcomingTours.map((t) => (
          <TourCard key={t.id} tour={t} />
        ))}
      </div>
    </div>
  ),
});
