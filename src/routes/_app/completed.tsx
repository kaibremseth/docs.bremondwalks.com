import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/PageHeader";
import { TourCard } from "@/components/TourCard";
import { useTours } from "@/hooks/useTours";
import { useT } from "@/i18n/LanguageProvider";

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
  return (
    <div>
      <PageHeader
        eyebrow={t("completed.eyebrow")}
        title={t("completed.title")}
        subtitle={t("completed.sub")}
      />
      {isLoading ? (
        <p className="text-sm text-muted-foreground">{t("upcoming.loading")}</p>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 animate-fade-up">
          {tours.map((tour) => (
            <TourCard key={tour.id} tour={tour} />
          ))}
        </div>
      )}
    </div>
  );
}
