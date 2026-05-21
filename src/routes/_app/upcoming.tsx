import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/PageHeader";
import { TourCard } from "@/components/TourCard";
import { useTours } from "@/hooks/useTours";
import { useT } from "@/i18n/LanguageProvider";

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
  const { t } = useT();
  const tours = data?.upcoming ?? [];
  return (
    <div>
      <PageHeader
        eyebrow={t("upcoming.eyebrow")}
        title={t("upcoming.title")}
        subtitle={t("upcoming.sub")}
      />
      {isLoading ? (
        <p className="text-sm text-muted-foreground">{t("upcoming.loading")}</p>
      ) : tours.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("upcoming.empty")}</p>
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
