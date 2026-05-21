export function TourCardSkeleton() {
  return (
    <div className="rounded-2xl glass overflow-hidden">
      <div className="relative aspect-[16/10] shimmer" />
      <div className="p-4 space-y-3">
        <div className="h-3 w-2/3 rounded shimmer" />
        <div className="h-3 w-1/3 rounded shimmer" />
        <div className="h-2 w-full rounded shimmer" />
      </div>
    </div>
  );
}

export function TourGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} style={{ animationDelay: `${i * 60}ms` }} className="animate-fade-up">
          <TourCardSkeleton />
        </div>
      ))}
    </div>
  );
}

export function VideoCardSkeleton() {
  return (
    <div className="rounded-2xl glass overflow-hidden">
      <div className="relative aspect-video shimmer" />
      <div className="p-4 space-y-2">
        <div className="h-3 w-3/4 rounded shimmer" />
        <div className="h-2 w-1/3 rounded shimmer" />
      </div>
    </div>
  );
}
