export default function ProductDetailLoading() {
  return (
    <main className="store-shell py-6">
      <div className="h-5 w-36 animate-pulse rounded bg-slate-200" />
      <div className="mt-8 grid gap-5 lg:grid-cols-[96px_minmax(0,1fr)_390px]">
        <div className="hidden space-y-3 lg:block">
          <div className="aspect-square animate-pulse rounded-xl bg-slate-200" />
          <div className="aspect-square animate-pulse rounded-xl bg-slate-200" />
          <div className="aspect-square animate-pulse rounded-xl bg-slate-200" />
        </div>
        <div className="aspect-[4/5] animate-pulse rounded-2xl bg-slate-200" />
        <div className="py-8">
          <div className="h-4 w-24 animate-pulse rounded bg-teal-100" />
          <div className="mt-4 h-12 w-4/5 animate-pulse rounded bg-slate-200" />
          <div className="mt-4 h-12 w-3/5 animate-pulse rounded bg-slate-200" />
          <div className="mt-8 h-8 w-44 animate-pulse rounded bg-slate-200" />
          <div className="mt-8 h-24 w-full animate-pulse rounded bg-slate-200" />
          <div className="mt-8 h-10 w-64 animate-pulse rounded-xl bg-slate-300" />
        </div>
      </div>
    </main>
  );
}
