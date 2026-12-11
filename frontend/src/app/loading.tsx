export default function Loading() {
  return <section className="site-wrap py-16 md:py-24" aria-busy="true" aria-label="Loading page">
    <span className="sr-only" role="status">Loading portfolio…</span>
    <div className="grid items-center gap-12 md:grid-cols-[1.2fr_1fr] md:gap-20 motion-safe:animate-pulse" aria-hidden="true">
      <div className="space-y-7">
        <div className="h-3 w-28 rounded-full bg-stone-200/60" />
        <div className="space-y-4"><div className="h-12 w-4/5 rounded-lg bg-stone-200/70" /><div className="h-12 w-3/5 rounded-lg bg-stone-200/70" /></div>
        <div className="space-y-3"><div className="h-3 w-full max-w-md rounded-full bg-stone-200/50" /><div className="h-3 w-4/5 max-w-sm rounded-full bg-stone-200/50" /></div>
        <div className="flex gap-3"><div className="h-11 w-36 rounded-xl bg-stone-200/70" /><div className="h-11 w-28 rounded-xl bg-stone-200/40" /></div>
      </div>
      <div className="aspect-[4/5] w-3/4 max-w-80 rounded-3xl bg-stone-200/50 md:justify-self-end" />
    </div>
  </section>;
}
