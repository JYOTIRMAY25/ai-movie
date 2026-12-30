export function SkeletonCard() {
  return (
    <div className="flex flex-col gap-3" aria-hidden="true">
      <div
        className="cv-skeleton w-full rounded-[10px]"
        style={{ aspectRatio: '2 / 3', border: '1px solid var(--border-subtle)' }}
      />
      <div className="flex flex-col gap-2 px-0.5">
        <div className="cv-skeleton h-4 w-4/5 rounded" />
        <div className="cv-skeleton h-3 w-2/5 rounded" />
      </div>
    </div>
  );
}
