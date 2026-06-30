export default function CheckoutLoading() {
  return (
    <main className="store-shell py-6">
      <div className="h-4 w-36 animate-pulse rounded bg-teal-100" />
      <div className="mt-3 h-12 w-56 animate-pulse rounded bg-slate-200" />
      <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_390px]">
        <div className="h-[520px] animate-pulse rounded-2xl bg-slate-200" />
        <div className="h-[420px] animate-pulse rounded-2xl bg-slate-200" />
      </div>
    </main>
  );
}
