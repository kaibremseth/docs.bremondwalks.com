import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/PageHeader";
import { TourCard } from "@/components/TourCard";
import { useTours } from "@/hooks/useTours";
import { useT } from "@/i18n/LanguageProvider";
import {
  AtmosphereFilters,
  DEFAULT_FILTER,
  applyTourFilter,
  type TourFilterValue,
} from "@/components/AtmosphereFilters";
import { TourGridSkeleton } from "@/components/Skeletons";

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
  const { t } = useT();
  const tours = data?.completed ?? [];
  const [filter, setFilter] = useState<TourFilterValue>({
    ...DEFAULT_FILTER,
    status: "Completed",
  });
  const filtered = applyTourFilter(tours, filter);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t("completed.eyebrow")}
        title={t("completed.title")}
        subtitle={t("completed.sub")}
      />

      {tours.length > 0 && (
        <AtmosphereFilters
          tours={tours}
          value={filter}
          onChange={setFilter}
          showStatus={false}
        />
      )}

      {isLoading ? (
        <TourGridSkeleton count={6} />
      ) : filtered.length === 0 ? (
        <div className="glass rounded-2xl p-10 text-center animate-fade-up">
          <p className="text-sm text-muted-foreground">
            {tours.length === 0
              ? t("upcoming.loading")
              : "No walks match these filters yet."}
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 animate-fade-up">
          {filtered.map((tour) => (
            <TourCard key={tour.id} tour={tour} />
          ))}
        </div>
      )}
    </div>
  );
}
