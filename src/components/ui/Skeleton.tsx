/* Loading shapes (Phase 2). The atlas used to announce a lazy view
   with one small line of text; a skeleton holds the layout instead,
   so the page does not jump when the chunk lands. The pulse is
   killed globally for reduced-motion readers. */
export function SkeletonBlock({ className = "" }: { className?: string }) {
  return <div aria-hidden className={`animate-pulse bg-coal ${className}`} />;
}

export function SkeletonView({ label = "Loading the atlas" }: { label?: string }) {
  return (
    <div role="status" aria-label={label} className="py-6">
      <span className="sr-only">{label}</span>
      <SkeletonBlock className="h-10 w-64 max-w-full" />
      <SkeletonBlock className="mt-3 h-4 w-96 max-w-full" />
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <SkeletonBlock className="h-40" />
        <SkeletonBlock className="h-40" />
        <SkeletonBlock className="h-40" />
      </div>
      <SkeletonBlock className="mt-4 h-64 w-full" />
    </div>
  );
}
