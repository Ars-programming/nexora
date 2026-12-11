import { Skeleton, SkeletonCard, SkeletonRegion, SkeletonRows } from "@/components/ui";

/** Stands in for a page while its data loads. Give it the title if that is already known. */
export function PageSkeleton({
  title,
  variant = "cards",
}: {
  title?: string;
  variant?: "cards" | "rows";
}) {
  return (
    <>
      {title ? <h1 className="text-xl font-semibold text-balance">{title}</h1> : null}
      <SkeletonRegion label="Loading the page">
        {title ? null : <Skeleton className="h-7 w-48" />}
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
    </>
  );
}
