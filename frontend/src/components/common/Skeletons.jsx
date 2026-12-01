export function ProductCardSkeleton() {
  return (
    <div className="rounded-2xl bg-white p-3.5 shadow-card border border-slate-100 animate-pulse">
      <div className="aspect-[4/3] w-full rounded-xl bg-slate-200 mb-4" />
      <div className="h-3 w-20 bg-slate-200 rounded mb-2" />
      <div className="h-4 w-full bg-slate-200 rounded mb-1.5" />
      <div className="h-4 w-2/3 bg-slate-200 rounded mb-4" />
      <div className="flex items-center justify-between pt-2 border-t border-slate-100">
        <div className="h-5 w-20 bg-slate-200 rounded" />
        <div className="h-9 w-9 bg-slate-200 rounded-xl" />
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {Array.from({ length: count }).map((_, idx) => (
        <ProductCardSkeleton key={idx} />
      ))}
    </div>
  );
}

export function PageLoader({ text = 'Loading SportSphere...' }) {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 px-4">
      <div className="relative h-14 w-14">
        <div className="absolute inset-0 rounded-full border-4 border-slate-200" />
        <div className="absolute inset-0 rounded-full border-4 border-t-[#FF6B2C] animate-spin" />
      </div>
      <p className="text-sm font-semibold text-slate-600 tracking-wide">{text}</p>
    </div>
  );
}
