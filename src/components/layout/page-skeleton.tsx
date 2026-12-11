import { Skeleton, SkeletonCard, SkeletonRegion, SkeletonRows } from "@/components/ui";

/** Stands in for a page while its data loads. */
export function PageSkeleton({ variant = "cards" }: { variant?: "cards" | "rows" }) {
  return (
    <SkeletonRegion label="Loading the page">
      <Skeleton className="h-7 w-48" />
      <Skeleton className="mt-3 mb-7 h-4 w-72 max-w-full" />
      {variant === "cards" ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <SkeletonCard key={index} />
          ))}
        </div>
      ) : (
        <SkeletonRows rows={8} />
      )}
    </SkeletonRegion>
  );
}
